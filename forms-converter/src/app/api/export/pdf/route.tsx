import { NextResponse } from 'next/server';
import ReactPDF, { Page, Text, View, Document, StyleSheet, Image, Font } from '@react-pdf/renderer';

export async function POST(req: Request) {
  try {
    const { formData, options } = await req.json();

    if (!formData || !formData.questions) {
      return NextResponse.json({ error: 'Dados do formulário inválidos' }, { status: 400 });
    }

    const baseSize = options?.fontSize || 10;
    const simpleMode = options?.simpleMode === true;

    // Estilos dinâmicos p/ layout denso
    const styles = StyleSheet.create({
      page: {
        paddingTop: 15,
        paddingBottom: 20,
        paddingHorizontal: 20,
        fontFamily: 'Helvetica',
        backgroundColor: simpleMode ? '#FFFFFF' : '#FDFBF7'
      },
      header: {
        marginBottom: 15,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        borderBottom: simpleMode ? '1px solid #E5E7EB' : '2px solid #E5E7EB',
        paddingBottom: 15
      },
      logo: {
        width: 140,
        height: 50,
        objectFit: 'contain',
        marginBottom: 12
      },
      title: {
        fontSize: baseSize + 8,
        fontWeight: 'bold',
        color: simpleMode ? '#000000' : '#1C1917',
        textAlign: 'center',
      },
      description: {
        fontSize: baseSize,
        color: simpleMode ? '#374151' : '#57534E',
        marginTop: 6,
        textAlign: 'center',
      },
      questionsContainer: {
        display: 'flex',
        flexDirection: 'row',
        flexWrap: 'wrap', 
        justifyContent: 'space-between'
      },
      questionBlock: {
        marginBottom: simpleMode ? 15 : 10,
        width: '48%', 
        padding: simpleMode ? 0 : 10,
        backgroundColor: simpleMode ? 'transparent' : '#FCFAF8',
        borderRadius: simpleMode ? 0 : 8,
        border: simpleMode ? 'none' : '1px solid #E7E5E4'
      },
      questionBlockFull: {
        marginBottom: simpleMode ? 15 : 10,
        width: '100%',
        padding: simpleMode ? 0 : 10,
        backgroundColor: simpleMode ? 'transparent' : '#FCFAF8',
        borderRadius: simpleMode ? 0 : 8,
        border: simpleMode ? 'none' : '1px solid #E7E5E4'
      },
      questionTitle: {
        fontSize: baseSize + 1,
        fontWeight: 'bold',
        color: simpleMode ? '#000000' : '#292524',
        marginBottom: 6
      },
      optionRow: {
        flexDirection: 'row',
        alignItems: 'flex-start',
        marginBottom: 2
      },
      bullet: {
        width: baseSize - 2,
        height: baseSize - 2,
        borderRadius: (baseSize - 2) / 2,
        border: simpleMode ? '1px solid #000000' : '1px solid #A8A29E',
        marginRight: 6,
        marginTop: 2
      },
      checkboxBullet: {
        width: baseSize - 2,
        height: baseSize - 2,
        border: simpleMode ? '1px solid #000000' : '1px solid #A8A29E',
        marginRight: 6,
        marginTop: 2
      },
      optionText: {
        fontSize: baseSize - 1,
        color: simpleMode ? '#000000' : '#44403C',
        flex: 1
      },
      textLine: {
        borderBottom: simpleMode ? '1px solid #000000' : '1px solid #D6D3D1',
        height: baseSize * 1.5,
        width: '100%',
        marginTop: 2
      },
      textLineShort: {
        borderBottom: simpleMode ? '1px solid #000000' : '1px solid #D6D3D1',
        height: baseSize * 1.5,
        width: '60%',
        marginTop: 2
      },
      linearScaleRow: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 15,
        marginTop: 10,
        marginBottom: 5
      },
      scaleItem: {
        flexDirection: 'column',
        alignItems: 'center',
        gap: 4
      },
      scaleLabel: {
        fontSize: baseSize - 2,
        color: simpleMode ? '#000' : '#6B7280'
      }
    });

    const MyDocument = () => (
      <Document>
        <Page size="A4" style={styles.page}>
          
          <View style={styles.header}>
            {options?.logoBase64 && (
              <Image style={styles.logo} src={options.logoBase64} />
            )}
            <Text style={styles.title}>{formData.title || 'Formulário Sem Título'}</Text>
            {formData.description && (
               <Text style={styles.description}>{formData.description}</Text>
            )}
          </View>

          <View style={styles.questionsContainer}>
            {formData.questions.map((q: any, i: number) => {
              
              // Se tiver muitas opções ou for de respostas longas, usa largura total
              const isFullType = ['paragraph', 'linear_scale'].includes(q.type);
              const useFullWidth = isFullType || (q.options && q.options.length > 5) || q.title.length > 70;

              return (
                <View key={i} style={useFullWidth ? styles.questionBlockFull : styles.questionBlock} wrap={false}>
                  <Text style={styles.questionTitle}>{i + 1}. {q.title}</Text>
                  
                  {q.type === 'multiple_choice' && q.options?.map((opt: string, j: number) => (
                    <View key={j} style={styles.optionRow}>
                      <View style={styles.bullet} />
                      <Text style={styles.optionText}>{opt}</Text>
                    </View>
                  ))}
                  
                  {q.type === 'checkboxes' && q.options?.map((opt: string, j: number) => (
                    <View key={j} style={styles.optionRow}>
                      <View style={styles.checkboxBullet} />
                      <Text style={styles.optionText}>{opt}</Text>
                    </View>
                  ))}
                  
                  {q.type === 'dropdown' && q.options?.map((opt: string, j: number) => (
                    <View key={j} style={styles.optionRow}>
                      <Text style={{...styles.optionText, marginRight: 5, width: 12, flex: 'none'}}>{j+1}.</Text>
                      <Text style={styles.optionText}>{opt}</Text>
                    </View>
                  ))}

                  {q.type === 'paragraph' && (
                    <View>
                      <View style={styles.textLine} />
                      <View style={styles.textLine} />
                      <View style={styles.textLine} />
                    </View>
                  )}

                  {q.type === 'short_text' && (
                    <View style={styles.textLineShort} />
                  )}

                  {q.type === 'linear_scale' && (
                    <View style={styles.linearScaleRow}>
                      {[1, 2, 3, 4, 5].map(num => (
                        <View key={num} style={styles.scaleItem}>
                          <Text style={styles.scaleLabel}>{num}</Text>
                          <View style={styles.bullet} />
                        </View>
                      ))}
                    </View>
                  )}
                  
                  {['date', 'time'].includes(q.type) && (
                     <View style={styles.textLineShort}>
                        <Text style={{...styles.optionText, color: '#9CA3AF', marginTop: 5}}>
                           {q.type === 'date' ? 'DD / MM / AAAA' : '-- : --'}
                        </Text>
                     </View>
                  )}

                </View>
              );
            })}
          </View>

        </Page>
      </Document>
    );

    const pdfStream = await ReactPDF.renderToStream(<MyDocument />);

    return new NextResponse(pdfStream as any, {
      status: 200,
      headers: {
        'Content-Type': 'application/pdf',
        'Content-Disposition': `attachment; filename="${formData.title.replace(/[^a-z0-9]/gi, '_').toLowerCase()}.pdf"`,
      },
    });

  } catch (error: any) {
    console.error('Erro PDF:', error);
    return NextResponse.json({ error: 'Erro ao gerar PDF', details: error.message }, { status: 500 });
  }
}
