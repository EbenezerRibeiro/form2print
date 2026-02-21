import { NextResponse } from "next/server";
import puppeteer from "puppeteer";

export async function POST(req: Request) {
  try {
    const { url } = await req.json();

    if (!url || typeof url !== "string") {
      return NextResponse.json(
        { error: "URL do formulário é obrigatória." },
        { status: 400 },
      );
    }

    // Configuração básica do Puppeteer
    const browser = await puppeteer.launch({
      headless: true,
      args: ["--no-sandbox", "--disable-setuid-sandbox"],
    });

    const page = await browser.newPage();

    // Simula User-Agent comum para evitar bloqueios simples
    await page.setUserAgent(
      "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
    );

    await page.goto(url, { waitUntil: "networkidle2", timeout: 30000 });

    const isGoogleForm = url.includes("docs.google.com/forms");
    const isMicrosoftForm =
      url.includes("forms.office.com") || url.includes("forms.microsoft.com");

    let formData = {
      title: "",
      description: "",
      questions: [] as any[],
    };

    if (isGoogleForm) {
      formData = await extractGoogleForms(page);
    } else if (isMicrosoftForm) {
      formData = await extractMicrosoftForms(page);
    } else {
      await browser.close();
      return NextResponse.json(
        {
          error:
            "URL inválida. Suportamos apenas Google Forms ou Microsoft Forms.",
        },
        { status: 400 },
      );
    }

    await browser.close();

    return NextResponse.json({ success: true, data: formData });
  } catch (error: any) {
    console.error("Erro ao processar formulário:", error);
    return NextResponse.json({ error: "Falha ao extrair dados do formulário.", details: error.message }, { status: 500 });
  }
}

async function extractGoogleForms(page: any) {
  // Script rodado dentro da página do Google Forms
  return await page.evaluate(() => {
    const titleElement = document.querySelector(".F9N0jd");
    const descElement = document.querySelector(".FHjvt");

    let title = titleElement
      ? (titleElement as HTMLElement).innerText
      : "Fomulário Sem Título";
    let description = descElement ? (descElement as HTMLElement).innerText : "";

    const questions: any[] = [];

    // Seleciona os blocos de perguntas
    const questionBlocks = document.querySelectorAll(".geS5n");

    questionBlocks.forEach((block) => {
      // Título da pergunta
      const qTitleEl = block.querySelector(".M7eMe");
      const questionTitle = qTitleEl
        ? (qTitleEl as HTMLElement).innerText
        : "Pergunta sem título";

      const options: string[] = [];
      let detectedType = "short_text"; // Default baseline

      // Busca por opções de múltipla escolha/radio/checkbox
      // Observação: Google Forms usa role="radio" e role="checkbox" ou .bzfPze (radio) .uVccjd (checkbox)
      const optionElements = block.querySelectorAll('[role="radio"], [role="checkbox"], .bzfPze, .uVccjd');
      
      let hasCheckboxes = false;

      if (optionElements.length > 0) {
        optionElements.forEach((opt) => {
          let text = opt.getAttribute("data-value") || opt.getAttribute("aria-label") || (opt as HTMLElement).innerText;
          
          if (opt.getAttribute("role") === "checkbox" || opt.classList.contains("uVccjd")) {
             hasCheckboxes = true;
          }

          if (text) {
             text = text.trim();
             if (text !== "Outro:" && !text.startsWith("Opção") && text !== "") {
                 if (text.includes(", Não selecionado")) text = text.replace(", Não selecionado", "");
                 if (text.includes(", Selecionado")) text = text.replace(", Selecionado", "");
                 options.push(text);
             }
          }
        });
      }

      // Detecção de Dropdown
      const dropdownElements = block.querySelectorAll(".vRMGwf.oJeWuf");
      if (dropdownElements.length > 0 && options.length === 0) {
        detectedType = "dropdown";
        dropdownElements.forEach((opt) => {
          const text = (opt as HTMLElement).innerText;
          if (text && text !== "Escolher") options.push(text.trim());
        });
      }

      // Falback Visual para Options
      if (options.length === 0 && detectedType !== "dropdown") {
        const fallbackElements = block.querySelectorAll(".aDTYNe, .n5vDny.Oic90c, .ulDsOb");
        fallbackElements.forEach((opt) => {
            const txt = (opt as HTMLElement).innerText;
            if (txt && txt.trim() !== "") options.push(txt.trim());
        });
      }

      // Detecção de Escala Linear (Ex: 1 a 5)
      const scaleElement = block.querySelector(".T2bwTa, .liRkpf");
      if (scaleElement && options.length > 2) {
          detectedType = "linear_scale"; 
      }

      // Detecção de Parágrafo vs Texto Curto (Textarea vs Input)
      if (options.length === 0) {
          const textArea = block.querySelector("textarea");
          if (textArea) detectedType = "paragraph";

          const dateInput = block.querySelector('input[type="date"]');
          if (dateInput) detectedType = "date";

          const timeInput = block.querySelector('input[type="time"]');
          if (timeInput) detectedType = "time";
      }

      const uniqueOptions = Array.from(new Set(options));
      
      // Decisão final do Tipo
      if (uniqueOptions.length > 0 && detectedType !== "dropdown" && detectedType !== "linear_scale") {
         detectedType = hasCheckboxes ? "checkboxes" : "multiple_choice";
      }

      questions.push({
        title: questionTitle.replace(/\*/g, "").trim(),
        options: uniqueOptions,
        type: detectedType,
      });
    });

    return { title, description, questions };
  });
}

async function extractMicrosoftForms(page: any) {
  // Script rodado dentro da página do MS Forms
  return await page.evaluate(() => {
    // Classes do MS forms mudam muito, isso é um best-effort básico
    const titleElement = document.querySelector(".office-form-title");
    const descElement = document.querySelector(".office-form-description");

    let title = titleElement
      ? (titleElement as HTMLElement).innerText
      : "Formulário Sem Título";
    let description = descElement ? (descElement as HTMLElement).innerText : "";

    const questions: any[] = [];

    const questionBlocks = document.querySelectorAll(".office-form-question");

    questionBlocks.forEach((block) => {
      const qTitleEl = block.querySelector(".office-form-question-title");
      const questionTitle = qTitleEl
        ? (qTitleEl as HTMLElement).innerText
        : "Pergunta sem título";

      const options: string[] = [];
      let detectedType = "short_text"; // Default

      const optionElements = block.querySelectorAll(".office-form-question-choice, .office-form-question-dropdown, [role='radio'], [role='checkbox']");

      let hasCheckboxes = false;

      if (optionElements.length > 0) {
        optionElements.forEach((opt) => {
          if (opt.getAttribute("role") === "checkbox" || opt.querySelector("input[type='checkbox']")) {
             hasCheckboxes = true;
          }

          const txt = (opt as HTMLElement).innerText;
          if (txt) {
             const cleanTxt = txt.trim();
             if (cleanTxt !== "") {
               options.push(cleanTxt);
             }
          }
        });
      }

      // MS Forms dropdown text fallback
      const dropdownElements = block.querySelectorAll(".dropdown-item, option");
      if (dropdownElements.length > 0 && options.length === 0) {
         detectedType = "dropdown";
         dropdownElements.forEach(opt => {
            const txt = (opt as HTMLElement).innerText;
            if (txt && txt.trim() !== "") options.push(txt.trim());
         });
      }

      // MS forms text/date check
      if (options.length === 0) {
         const textArea = block.querySelector("textarea");
         if (textArea) detectedType = "paragraph";

         const dateInput = block.querySelector("input[type='date']");
         if (dateInput) detectedType = "date";
      }

      const uniqueOptions = Array.from(new Set(options));
      
      if (uniqueOptions.length > 0 && detectedType !== "dropdown") {
         detectedType = hasCheckboxes ? "checkboxes" : "multiple_choice";
      }

      questions.push({
        title: questionTitle.replace(/\*/g, "").trim(),
        options: uniqueOptions,
        type: detectedType,
      });
    });

    return { title, description, questions };
  });
}
