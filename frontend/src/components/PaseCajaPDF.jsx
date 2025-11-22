/* src/components/PaseCajaPDF.jsx */
import React, { useRef, useEffect } from 'react';
import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';
import { formatCurrency, formatDate } from '@/lib/utils';

export default function PaseCajaPDF({ paseCaja, adeudo, onClose }) {
  const pdfRef = useRef(null);

  useEffect(() => {
    if (paseCaja && adeudo) {
      generatePDF();
    }
  }, [paseCaja, adeudo]);

  const generatePDF = () => {
    try {
      // Crear nueva instancia de jsPDF
      const doc = new jsPDF({
        orientation: 'portrait',
        unit: 'mm',
        format: 'a4'
      });

      // Logo y encabezado
      const logoUrl = '/logo-municipio.png';
      try {
        doc.addImage(logoUrl, 'PNG', 15, 15, 30, 30);
      } catch (error) {
        console.warn('Logo no encontrado, usando placeholder');
        doc.rect(15, 15, 30, 30);
        doc.setTextColor(100);
        doc.setFontSize(8);
        doc.text('LOGO', 30, 30, null, null, 'center');
      }

      // Título del documento
      doc.setTextColor(0);
      doc.setFontSize(16);
      doc.setFont('helvetica', 'bold');
      doc.text('PASE DE CAJA', 105, 30, null, null, 'center');

      // Subtítulo
      doc.setFontSize(12);
      doc.setFont('helvetica', 'normal');
      doc.text('GOBIERNO MUNICIPAL DE SAN PEDRO', 105, 40, null, null, 'center');
      doc.text('SECRETARÍA DE FINANZAS', 105, 45, null, null, 'center');

      // Línea divisoria
      doc.setDrawColor(0);
      doc.setLineWidth(0.5);
      doc.line(15, 55, 195, 55);

      // Información del contribuyente
      doc.setFontSize(11);
      doc.setFont('helvetica', 'bold');
      doc.text('DATOS DEL CONTRIBUYENTE', 15, 65);

      doc.setFont('helvetica', 'normal');
      doc.text(`Nombre: ${adeudo.tipo === 'impuesto_predial' ? adeudo.datos.nombre_contribuyente : adeudo.datos.nombre_razon_social}`, 15, 75);
      doc.text(`RFC: ${adeudo.tipo === 'impuesto_predial' ? adeudo.datos.rfc_contribuyente : adeudo.datos.rfc}`, 15, 82);

      if (adeudo.tipo === 'impuesto_predial') {
        doc.text(`Dirección: ${adeudo.datos.direccion_inmueble}`, 15, 89);
        doc.text(`Clave Catastral: ${adeudo.datos.clave_catastral}`, 15, 96);
      } else {
        doc.text(`Dirección: ${adeudo.datos.direccion_establecimiento}`, 15, 89);
        doc.text(`Número de Licencia: ${adeudo.datos.numero_licencia}`, 15, 96);
      }

      // Información del pase de caja
      doc.setFont('helvetica', 'bold');
      doc.text('DATOS DEL PASE DE CAJA', 110, 65);

      doc.setFont('helvetica', 'normal');
      doc.text(`Serie: ${paseCaja.serie}`, 110, 75);
      doc.text(`Folio: ${paseCaja.folio}`, 110, 82);
      doc.text(`Fecha: ${formatDate(paseCaja.fecha_generacion)}`, 110, 89);
      doc.text(`Vencimiento: ${formatDate(paseCaja.fecha_vencimiento)}`, 110, 96);

      // Conceptos de pago
      doc.setFont('helvetica', 'bold');
      doc.text('CONCEPTOS DE PAGO', 15, 115);

      const tableData = [];
      let totalGeneral = 0;

      if (adeudo.tipo === 'impuesto_predial') {
        adeudo.datos.detalles_periodos.forEach(periodo => {
          const totalPeriodo = periodo.importe_original + periodo.monto_actualizacion + periodo.monto_recargos;
          totalGeneral += totalPeriodo;

          tableData.push([
            `${periodo.anio} | ${periodo.periodo}`,
            formatCurrency(periodo.importe_original),
            formatCurrency(periodo.monto_actualizacion),
            formatCurrency(periodo.monto_recargos),
            formatCurrency(totalPeriodo)
          ]);
        });
      } else {
        const totalLicencia = adeudo.datos.monto_licencia;
        totalGeneral += totalLicencia;

        tableData.push([
          'Licencia de Funcionamiento',
          formatCurrency(totalLicencia),
          formatCurrency(0),
          formatCurrency(0),
          formatCurrency(totalLicencia)
        ]);
      }

      // Tabla de conceptos
      autoTable(doc, {
        head: [['Concepto', 'Importe Original', 'Actualización', 'Recargos', 'Total']],
        body: tableData,
        startY: 120,
        headStyles: {
          fillColor: [30, 64, 175],
          textColor: 255,
          fontSize: 10,
          font: 'helvetica',
          fontStyle: 'bold'
        },
        bodyStyles: {
          fontSize: 9,
          font: 'helvetica'
        },
        columnStyles: {
          0: { cellWidth: 50 },
          1: { cellWidth: 30, halign: 'right' },
          2: { cellWidth: 30, halign: 'right' },
          3: { cellWidth: 30, halign: 'right' },
          4: { cellWidth: 30, halign: 'right' }
        },
        didParseCell: function(data) {
          if (data.section === 'body' && data.row.index === tableData.length - 1) {
            data.cell.styles.fontStyle = 'bold';
            data.cell.styles.textColor = [30, 64, 175];
          }
        },
        margin: { left: 15, right: 15 }
      });

      // Total general
      const finalY = doc.lastAutoTable.finalY + 10;
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(12);
      doc.text('TOTAL A PAGAR:', 15, finalY);
      doc.setFontSize(18);
      doc.setTextColor(220, 38, 38); // Rojo
      doc.text(formatCurrency(totalGeneral), 195, finalY, null, null, 'right');

      // Instrucciones de pago
      doc.setTextColor(0);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(11);
      doc.text('INSTRUCCIONES DE PAGO', 15, finalY + 20);

      doc.setFont('helvetica', 'normal');
      doc.setFontSize(9);
      const instructions = [
        '1. Este pase de caja tiene validez por 15 días naturales a partir de la fecha de generación.',
        '2. Puede realizar el pago en las oficinas de Recaudación, cajeros Banorte o mediante transferencia bancaria.',
        '3. Al realizar el pago, conserve este comprobante como respaldo de su transacción.',
        '4. Los pagos realizados fuera de la fecha de vencimiento generarán recargos adicionales.',
        '5. Para cualquier aclaración, comuníquese al (984) 871-0000 o visite nuestras oficinas.'
      ];

      instructions.forEach((instruction, index) => {
        doc.text(`• ${instruction}`, 15, finalY + 30 + (index * 6));
      });

      // Pie de página
      const pageCount = doc.internal.getNumberOfPages();
      for (let i = 1; i <= pageCount; i++) {
        doc.setPage(i);
        doc.setFontSize(8);
        doc.setTextColor(150);
        doc.text(`Página ${i} de ${pageCount}`, 105, 285, null, null, 'center');
        doc.text('Este documento no requiere sellado o firma para ser válido', 105, 290, null, null, 'center');
      }

      // Generar y abrir el PDF
      doc.save(`pase_caja_${paseCaja.serie}_${paseCaja.folio}.pdf`);

      // Cerrar el modal después de descargar
      if (onClose) {
        setTimeout(onClose, 1000);
      }
    } catch (error) {
      console.error('Error al generar el PDF:', error);

      // Mostrar mensaje de error al usuario
      alert('Error al generar el PDF. Por favor, intente nuevamente o contacte al soporte.');

      if (onClose) {
        onClose();
      }
    }
  };

  return (
    <div ref={pdfRef} className="hidden">
      {/* Contenido invisible que se usa para generar el PDF */}
      <div className="p-8 bg-white">
        <div className="flex justify-between items-start mb-8">
          <div>
            <h1 className="text-2xl font-bold mb-1">PASE DE CAJA</h1>
            <p className="text-gray-600">GOBIERNO MUNICIPAL DE SAN PEDRO</p>
            <p className="text-gray-600">SECRETARÍA DE FINANZAS</p>
          </div>
          <div className="text-right">
            <p className="font-mono text-sm">Serie: {paseCaja?.serie}</p>
            <p className="font-mono text-sm">Folio: {paseCaja?.folio}</p>
            <p className="text-sm">Fecha: {formatDate(paseCaja?.fecha_generacion)}</p>
            <p className="text-sm">Vencimiento: {formatDate(paseCaja?.fecha_vencimiento)}</p>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-8 mb-8">
          <div>
            <h2 className="font-bold mb-2">DATOS DEL CONTRIBUYENTE</h2>
            <div className="space-y-1 text-sm">
              <p><span className="font-bold">Nombre:</span> {adeudo?.tipo === 'impuesto_predial' ? adeudo.datos.nombre_contribuyente : adeudo.datos.nombre_razon_social}</p>
              <p><span className="font-bold">RFC:</span> {adeudo?.tipo === 'impuesto_predial' ? adeudo.datos.rfc_contribuyente : adeudo.datos.rfc}</p>
              <p><span className="font-bold">Dirección:</span> {adeudo?.tipo === 'impuesto_predial' ? adeudo.datos.direccion_inmueble : adeudo.datos.direccion_establecimiento}</p>
              {adeudo?.tipo === 'impuesto_predial' ? (
                <p><span className="font-bold">Clave Catastral:</span> {adeudo.datos.clave_catastral}</p>
              ) : (
                <p><span className="font-bold">Número de Licencia:</span> {adeudo.datos.numero_licencia}</p>
              )}
            </div>
          </div>

          <div>
            <h2 className="font-bold mb-2">DETALLE DE PAGO</h2>
            <div className="space-y-2 text-sm">
              {adeudo?.tipo === 'impuesto_predial' ? (
                adeudo.datos.detalles_periodos?.map((periodo, index) => (
                  <div key={index} className="flex justify-between py-1 border-b">
                    <span>{periodo.anio} | {periodo.periodo}</span>
                    <span className="font-mono">{formatCurrency(periodo.total)}</span>
                  </div>
                ))
              ) : (
                <div className="flex justify-between py-1 border-b">
                  <span>Licencia de Funcionamiento</span>
                  <span className="font-mono">{formatCurrency(adeudo.datos.monto_licencia)}</span>
                </div>
              )}

              <div className="flex justify-between pt-2 font-bold text-lg text-red-600">
                <span>TOTAL A PAGAR:</span>
                <span className="font-mono">
                  {formatCurrency(adeudo?.tipo === 'impuesto_predial'
                    ? adeudo.datos.detalles_periodos?.reduce((sum, p) => sum + p.total, 0)
                    : adeudo.datos.monto_licencia)}
                </span>
              </div>
            </div>
          </div>
        </div>

        <div className="bg-gray-50 p-4 rounded-lg text-sm">
          <h2 className="font-bold mb-2">INSTRUCCIONES DE PAGO</h2>
          <ul className="list-disc pl-5 space-y-1">
            <li>Este pase de caja tiene validez por 15 días naturales a partir de la fecha de generación.</li>
            <li>Puede realizar el pago en las oficinas de Recaudación, cajeros Banorte o mediante transferencia bancaria.</li>
            <li>Al realizar el pago, conserve este comprobante como respaldo de su transacción.</li>
            <li>Los pagos realizados fuera de la fecha de vencimiento generarán recargos adicionales.</li>
            <li>Para cualquier aclaración, comuníquese al (984) 871-0000 o visite nuestras oficinas.</li>
          </ul>
        </div>
      </div>
    </div>
  );
}