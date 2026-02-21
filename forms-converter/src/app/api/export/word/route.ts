import { NextResponse } from 'next/server';
import { Document, Paragraph, TextRun, Packer, HeadingLevel, ImageRun, AlignmentType } from 'docx';

export async function POST(req: Request) {
  try {
    const { formData, options } = await req.json();

    if (!formData || !formData.questions) {
      return NextResponse.json({ error: 'Dados do formulário inválidos' }, { status: 400 });
    }

    const fontSizePoints = options?.fontSize || 12;
    const simpleMode = options?.simpleMode === true;
    
    // Word usa "meios pontos" (half-points) para tamanho da fonte. Ex: 24 = 12pt
    const wordFontSize = fontSizePoints * 2;
    const titleFontSize = (fontSizePoints + 4) * 2;

    const docChildren: any[] = [];

    // Lida com Logo (Se houver upload)
    if (options?.logoBase64) {
       try {
         // O pacote docx precisa do Buffer e das dimensoes exatas.
         const base64Data = options.logoBase64.replace(/^data:image\/\w+;base64,/, "");
         const imageBuffer = Buffer.from(base64Data, 'base64');
         
         const image = new Paragraph({
           alignment: AlignmentType.CENTER,
           children: [
             new ImageRun({
               data: imageBuffer as Buffer,
               transformation: {
                 width: 160,
                 height: 60,
               },
               type: 'png' // Forçar png ajuda a evitar crashes da lib
             }),
           ],
           spacing: { after: 300 },
         });
         docChildren.push(image);
       } catch (e) {
         console.warn("Falha ao incluir logo no word", e);
       }
    }

    // Título Principal
    docChildren.push(
      new Paragraph({
        text: formData.title || 'Formulário Sem Título',
        heading: HeadingLevel.HEADING_1,
        alignment: AlignmentType.CENTER,
        spacing: { after: 200 },
        children: [
          new TextRun({ text: formData.title || 'Formulário Sem Título', bold: true, size: titleFontSize + 4, font: "Arial" })
        ]
      })
    );

    // Descrição
    if (formData.description) {
      docChildren.push(
        new Paragraph({
          children: [
             new TextRun({ text: formData.description, size: wordFontSize, font: "Arial", color: "555555", italics: true })
          ],
          alignment: AlignmentType.CENTER,
          spacing: { after: 400 },
        })
      );
    }
    
    // Divisor
    if (!simpleMode) {
      docChildren.push(
        new Paragraph({
          children: [new TextRun({ text: "=====================================================================", color: "CCCCCC", size: 16 })],
          alignment: AlignmentType.CENTER,
          spacing: { after: 400 },
        })
      );
    }

    // Perguntas
    formData.questions.forEach((q: any, i: number) => {
      
      let numColor = simpleMode ? "000000" : "2563EB";
      let qColor = simpleMode ? "000000" : "111827";
      let shadingObj = simpleMode ? undefined : {
          type: "clear",
          color: "auto",
          fill: "F9FAFB",
      };

      // Título da Pergunta
      docChildren.push(
        new Paragraph({
          children: [
            new TextRun({ text: `${i + 1}. `, bold: true, size: wordFontSize + 2, font: "Arial", color: numColor }), // Numero
            new TextRun({ text: q.title, bold: true, size: wordFontSize + 2, font: "Arial", color: qColor })
          ],
          spacing: { before: 300, after: 150 },
          // @ts-ignore
          shading: shadingObj,
        })
      );

      switch (q.type) {
        case 'multiple_choice':
          q.options?.forEach((opt: string) => {
            docChildren.push(
              new Paragraph({
                children: [
                  new TextRun({ text: `    ○  ${opt}`, size: wordFontSize, font: "Arial" })
                ],
                spacing: { after: 40 },
              })
            );
          });
          break;
        case 'checkboxes':
          q.options?.forEach((opt: string) => {
            docChildren.push(
              new Paragraph({
                children: [
                  new TextRun({ text: `    □  ${opt}`, size: wordFontSize, font: "Arial" })
                ],
                spacing: { after: 40 },
              })
            );
          });
          break;
        case 'dropdown':
          q.options?.forEach((opt: string, idx: number) => {
            docChildren.push(
              new Paragraph({
                children: [
                   new TextRun({ text: `    ${idx + 1}.  ${opt}`, size: wordFontSize, font: "Arial" })
                ],
                spacing: { after: 40 },
              })
            );
          });
          break;
        case 'linear_scale':
          const scaleText = [1,2,3,4,5].map(n => `  ${n} (○)  `).join('   ');
          docChildren.push(
            new Paragraph({
              children: [
                 new TextRun({ text: scaleText, size: wordFontSize, font: "Arial" })
              ],
              spacing: { before: 100, after: 200 },
              alignment: AlignmentType.CENTER
            })
          );
          break;
        case 'date':
          docChildren.push(
             new Paragraph({
               children: [new TextRun({ text: '    DD / MM / AAAA', color: "888888", size: wordFontSize })],
               spacing: { before: 100, after: 200 },
             })
          );
          break;
        case 'time':
          docChildren.push(
             new Paragraph({
               children: [new TextRun({ text: '    __ : __', color: "888888", size: wordFontSize })],
               spacing: { before: 100, after: 200 },
             })
          );
          break;
        case 'paragraph':
           docChildren.push(
             new Paragraph({
               children: [
                 new TextRun({ text: '_______________________________________________________', color: "CCCCCC" }),
               ],
               spacing: { before: 100, after: 100 },
             }),
             new Paragraph({
               children: [
                 new TextRun({ text: '_______________________________________________________', color: "CCCCCC" }),
               ],
               spacing: { after: 100 },
             }),
             new Paragraph({
               children: [
                 new TextRun({ text: '_______________________________________________________', color: "CCCCCC" })
               ],
               spacing: { after: 200 },
             })
           );
           break;
        case 'short_text':
        default:
           docChildren.push(
             new Paragraph({
               children: [
                 new TextRun({ text: '__________________________________', color: "CCCCCC" })
               ],
               spacing: { before: 100, after: 200 },
             })
           );
           break;
      }
    });

    const doc = new Document({
      sections: [{
        properties: {
          //@ts-ignore margens super apertadas para caber mais coisa
          page: {
             margin: {
               top: 700,
               right: 700,
               bottom: 700,
               left: 700,
             },
          },
        },
        children: docChildren,
      }],
    });

    const buffer = await Packer.toBuffer(doc);

    return new NextResponse(buffer as any, {
      status: 200,
      headers: {
        'Content-Type': 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
        'Content-Disposition': `attachment; filename="${formData.title.replace(/[^a-z0-9]/gi, '_').toLowerCase()}.docx"`,
      },
    });

  } catch (error: any) {
     console.error('Erro geral DOCX:', error);
     return NextResponse.json({ error: 'Erro ao gerar Word', details: error.message }, { status: 500 });
  }
}
