import { jsPDF } from 'jspdf';
import {
  calculateEntryAverage,
  formatSpanishDate,
  getTodayIso,
  MOOD_LABELS,
  ratingToPositivePercent,
  shiftIsoDate,
} from '../data/seedData';
import { DailyEntry, PdfExportOptions, PersonalConstruct } from '../types/constructs';

export function filterEntriesForReport(entries: DailyEntry[], options: PdfExportOptions): DailyEntry[] {
  const sorted = [...entries].sort((a, b) => a.date.localeCompare(b.date));
  if (sorted.length === 0) return [];

  const today = getTodayIso();
  if (options.range === 'custom') {
    const start = options.customStartDate || sorted[0].date;
    const end = options.customEndDate || today;
    return sorted.filter((e) => e.date >= start && e.date <= end);
  }
  if (options.range === 'all') {
    return sorted;
  }

  const days = options.range === '7d' ? 7 : options.range === '14d' ? 14 : 30;
  const latestDate = sorted[sorted.length - 1].date > today ? sorted[sorted.length - 1].date : today;
  const cutoff = shiftIsoDate(latestDate, -(days - 1));
  return sorted.filter((e) => e.date >= cutoff);
}

function hexToRgb(hex: string): [number, number, number] {
  const clean = hex.replace('#', '');
  if (clean.length !== 6) return [15, 118, 110];
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  return [r, g, b];
}

export function generateClinicalPdfReport(
  constructs: PersonalConstruct[],
  allEntries: DailyEntry[],
  options: PdfExportOptions
): void {
  const entries = filterEntriesForReport(allEntries, options);
  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const margin = 16;
  const contentWidth = pageWidth - margin * 2;
  let y = 18;

  const ensureSpace = (neededMm: number) => {
    if (y + neededMm > pageHeight - 18) {
      doc.addPage();
      y = 18;
    }
  };

  // Header
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(16);
  doc.setTextColor(15, 23, 42);
  doc.text('Informe de Seguimiento Constructivista', margin, y);

  y += 6;
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.5);
  doc.setTextColor(71, 85, 105);
  doc.text('Análisis funcional diario mediante constructos bipolares (escala 1–10)', margin, y);

  y += 5;
  doc.setDrawColor(203, 213, 225);
  doc.setLineWidth(0.3);
  doc.line(margin, y, pageWidth - margin, y);
  y += 6;

  // Clinical metadata block
  const periodLabel =
    entries.length > 0
      ? `${formatSpanishDate(entries[0].date, 'medium')} — ${formatSpanishDate(entries[entries.length - 1].date, 'medium')}`
      : 'Sin registros en el periodo';

  doc.setFontSize(9);
  const metaRows: Array<[string, string]> = [
    ['Fecha de emisión:', formatSpanishDate(getTodayIso(), 'full')],
    ['Periodo analizado:', `${periodLabel} (${entries.length} ${entries.length === 1 ? 'registro' : 'registros'})`],
  ];
  if (options.patientLabel.trim()) {
    metaRows.unshift(['Paciente / Referencia:', options.patientLabel.trim()]);
  }
  if (options.psychologistName.trim()) {
    metaRows.push(['Profesional destinatario:', options.psychologistName.trim()]);
  }

  metaRows.forEach(([label, value]) => {
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(51, 65, 85);
    doc.text(label, margin, y);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(15, 23, 42);
    doc.text(value, margin + 44, y);
    y += 5;
  });

  y += 4;

  // Executive KPI Summary Row
  if (entries.length > 0) {
    const validAverages = entries
      .map((e) => calculateEntryAverage(e, constructs, true))
      .filter((v): v is number => v !== null);
    const overallMean =
      validAverages.length > 0
        ? validAverages.reduce((a, b) => a + b, 0) / validAverages.length
        : null;
    const avgMood = entries.reduce((sum, e) => sum + e.mood, 0) / entries.length;

    let trendText = 'Estable';
    if (validAverages.length >= 4) {
      const half = Math.floor(validAverages.length / 2);
      const firstHalf = validAverages.slice(0, half).reduce((a, b) => a + b, 0) / half;
      const secondHalf = validAverages.slice(half).reduce((a, b) => a + b, 0) / (validAverages.length - half);
      const diff = firstHalf - secondHalf; // positive diff = moved toward 1 (positive pole)
      if (diff >= 0.4) trendText = `Mejora (+${diff.toFixed(1)} hacia polo positivo)`;
      else if (diff <= -0.4) trendText = `Retroceso (${diff.toFixed(1)} hacia polo opuesto)`;
    }

    ensureSpace(22);
    doc.setFillColor(248, 250, 252);
    doc.setDrawColor(226, 232, 240);
    doc.roundedRect(margin, y, contentWidth, 18, 1.5, 1.5, 'FD');

    const colW = contentWidth / 3;
    const kpis = [
      {
        title: 'Media Global (1 Positivo · 10 Negativo)',
        value: overallMean !== null ? `${overallMean.toFixed(1)} / 10 (${ratingToPositivePercent(overallMean)}%)` : '—',
      },
      {
        title: 'Estado de Ánimo Medio',
        value: `${avgMood.toFixed(1)} / 5`,
      },
      {
        title: 'Tendencia del Periodo',
        value: trendText,
      },
    ];

    kpis.forEach((kpi, idx) => {
      const xPos = margin + 4 + idx * colW;
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(7.5);
      doc.setTextColor(100, 116, 139);
      doc.text(kpi.title, xPos, y + 6);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(10);
      doc.setTextColor(15, 23, 42);
      doc.text(kpi.value, xPos, y + 13);
    });

    y += 24;
  }

  // Section: Construct Summary Table
  const sortedConstructs = [...constructs].sort((a, b) => a.order - b.order);
  if (options.includeConstructSummary && sortedConstructs.length > 0) {
    ensureSpace(24);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(11.5);
    doc.setTextColor(15, 23, 42);
    doc.text('1. Constructos Personales y Promedios del Periodo', margin, y);
    y += 5;

    // Table header
    doc.setFillColor(241, 245, 249);
    doc.rect(margin, y, contentWidth, 7, 'F');
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8);
    doc.setTextColor(51, 65, 85);
    doc.text('Polo Positivo (1)', margin + 2, y + 4.8);
    doc.text('Antónimo / Opuesto (10)', margin + 52, y + 4.8);
    doc.text('Área', margin + 102, y + 4.8);
    doc.text('Media', margin + 130, y + 4.8);
    doc.text('Rango', margin + 150, y + 4.8);
    y += 7;

    sortedConstructs.forEach((c, index) => {
      const vals = entries
        .map((e) => e.ratings[c.id])
        .filter((v): v is number => typeof v === 'number');
      if (c.archived && vals.length === 0) return;

      ensureSpace(8);
      if (index % 2 === 1) {
        doc.setFillColor(250, 251, 252);
        doc.rect(margin, y, contentWidth, 7, 'F');
      }

      const avg = vals.length > 0 ? (vals.reduce((a, b) => a + b, 0) / vals.length).toFixed(1) : '—';
      const min = vals.length > 0 ? Math.min(...vals) : null;
      const max = vals.length > 0 ? Math.max(...vals) : null;
      const rangeStr = min !== null && max !== null ? `${min} – ${max}` : '—';

      doc.setFont('helvetica', 'bold');
      doc.setFontSize(8.5);
      doc.setTextColor(15, 118, 110);
      doc.text(doc.splitTextToSize(c.positiveTrait, 46)[0], margin + 2, y + 4.8);

      doc.setFont('helvetica', 'normal');
      doc.setTextColor(71, 85, 105);
      doc.text(doc.splitTextToSize(c.negativeTrait, 46)[0], margin + 52, y + 4.8);
      doc.text(c.area, margin + 102, y + 4.8);

      doc.setFont('helvetica', 'bold');
      doc.setTextColor(15, 23, 42);
      doc.text(avg === '—' ? '—' : `${avg} / 10`, margin + 130, y + 4.8);

      doc.setFont('helvetica', 'normal');
      doc.setTextColor(71, 85, 105);
      doc.text(rangeStr, margin + 150, y + 4.8);

      doc.setDrawColor(226, 232, 240);
      doc.line(margin, y + 7, pageWidth - margin, y + 7);
      y += 7;
    });

    y += 7;
  }

  // Section: Vector Evolution Chart
  if (options.includeEvolutionChart && entries.length >= 2) {
    ensureSpace(74);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(11.5);
    doc.setTextColor(15, 23, 42);
    doc.text('2. Gráfica de Evolución Temporal', margin, y);
    y += 4;

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8);
    doc.setTextColor(100, 116, 139);
    doc.text('Eje vertical: arriba = Polo Positivo (1) · abajo = Polo Negativo (10). Línea gruesa: media global.', margin, y + 2);
    y += 6;

    const chartX = margin + 12;
    const chartY = y;
    const chartW = contentWidth - 14;
    const chartH = 48;

    // Frame & horizontal gridlines for 1, 3, 5.5, 8, 10
    doc.setFillColor(252, 253, 254);
    doc.setDrawColor(226, 232, 240);
    doc.rect(chartX, chartY, chartW, chartH, 'FD');

    const yTicks = [1, 3, 5, 7, 10];
    yTicks.forEach((val) => {
      const py = chartY + ((val - 1) / 9) * chartH;
      doc.setDrawColor(236, 240, 245);
      doc.setLineWidth(0.2);
      doc.line(chartX, py, chartX + chartW, py);
      doc.setFontSize(7);
      doc.setTextColor(100, 116, 139);
      const label = val === 1 ? '1 (+)' : val === 10 ? '10 (-)' : String(val);
      doc.text(label, margin, py + 1.5);
    });

    const getX = (idx: number) =>
      entries.length === 1 ? chartX + chartW / 2 : chartX + (idx / (entries.length - 1)) * chartW;
    const getY = (score: number) => chartY + ((score - 1) / 9) * chartH;

    // Plot active constructs softly
    const activeForChart = sortedConstructs.filter((c) => !c.archived).slice(0, 6);
    activeForChart.forEach((c) => {
      const [r, g, b] = hexToRgb(c.color);
      doc.setDrawColor(r, g, b);
      doc.setLineWidth(0.35);
      let prevPt: { x: number; y: number } | null = null;
      entries.forEach((e, idx) => {
        const val = e.ratings[c.id];
        if (typeof val !== 'number') {
          prevPt = null;
          return;
        }
        const pt = { x: getX(idx), y: getY(val) };
        if (prevPt) {
          doc.line(prevPt.x, prevPt.y, pt.x, pt.y);
        }
        prevPt = pt;
      });
    });

    // Plot global average bold line
    doc.setDrawColor(15, 23, 42);
    doc.setLineWidth(0.85);
    let prevAvgPt: { x: number; y: number } | null = null;
    entries.forEach((e, idx) => {
      const avg = calculateEntryAverage(e, constructs, true);
      if (avg === null) {
        prevAvgPt = null;
        return;
      }
      const pt = { x: getX(idx), y: getY(avg) };
      if (prevAvgPt) {
        doc.line(prevAvgPt.x, prevAvgPt.y, pt.x, pt.y);
      }
      doc.setFillColor(15, 23, 42);
      doc.circle(pt.x, pt.y, 0.9, 'F');
      prevAvgPt = pt;
    });

    // X-axis date labels (max 6 ticks)
    const step = Math.max(1, Math.ceil(entries.length / 6));
    doc.setFontSize(7);
    doc.setTextColor(100, 116, 139);
    entries.forEach((e, idx) => {
      if (idx === 0 || idx === entries.length - 1 || idx % step === 0) {
        const xPos = getX(idx);
        const shortDate = formatSpanishDate(e.date, 'short');
        doc.text(shortDate, Math.min(xPos - 4, pageWidth - margin - 10), chartY + chartH + 4.5);
      }
    });

    y = chartY + chartH + 9;

    // Legend
    let legX = margin;
    doc.setFontSize(7.5);
    activeForChart.forEach((c) => {
      const label = c.positiveTrait;
      const itemW = doc.getTextWidth(label) + 8;
      if (legX + itemW > pageWidth - margin) {
        legX = margin;
        y += 4.5;
      }
      const [r, g, b] = hexToRgb(c.color);
      doc.setFillColor(r, g, b);
      doc.rect(legX, y - 2, 3, 1.5, 'F');
      doc.setTextColor(71, 85, 105);
      doc.text(label, legX + 4.5, y);
      legX += itemW + 2;
    });

    y += 8;
  }

  // Section: Daily Chronological Log & Functional Notes
  if (options.includeDailyNotes) {
    ensureSpace(18);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(11.5);
    doc.setTextColor(15, 23, 42);
    const sectionNum =
      options.includeConstructSummary && options.includeEvolutionChart
        ? '3.'
        : options.includeConstructSummary || options.includeEvolutionChart
        ? '2.'
        : '1.';
    doc.text(`${sectionNum} Bitácora Cronológica y Notas Contextuales`, margin, y);
    y += 6;

    const chronoDesc = [...entries].sort((a, b) => b.date.localeCompare(a.date));
    if (chronoDesc.length === 0) {
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(9);
      doc.setTextColor(100, 116, 139);
      doc.text('No hay entradas registradas en el rango seleccionado.', margin, y);
    } else {
      chronoDesc.forEach((entry) => {
        const avg = calculateEntryAverage(entry, constructs, true);
        const moodText = MOOD_LABELS[entry.mood].label;
        const triggerLines = entry.trigger
          ? doc.splitTextToSize(`Contexto / Detonante: ${entry.trigger}`, contentWidth - 6)
          : [];
        const noteLines = entry.notes
          ? doc.splitTextToSize(entry.notes, contentWidth - 6)
          : [];

        const ratedPairs = sortedConstructs
          .filter((c) => typeof entry.ratings[c.id] === 'number')
          .map((c) => `${c.positiveTrait}: ${entry.ratings[c.id]}/10`);
        const ratingsLine = doc.splitTextToSize(ratedPairs.join('  ·  '), contentWidth - 6);

        const blockHeight =
          10 +
          triggerLines.length * 4.2 +
          noteLines.length * 4.2 +
          ratingsLine.length * 4 +
          6;

        ensureSpace(Math.min(blockHeight, 60));

        // Header line of entry
        doc.setFillColor(248, 250, 252);
        doc.setDrawColor(226, 232, 240);
        doc.rect(margin, y, contentWidth, 6.5, 'FD');

        doc.setFont('helvetica', 'bold');
        doc.setFontSize(9);
        doc.setTextColor(15, 23, 42);
        doc.text(formatSpanishDate(entry.date, 'full'), margin + 3, y + 4.4);

        doc.setFont('helvetica', 'normal');
        doc.setFontSize(8.5);
        doc.setTextColor(15, 118, 110);
        const rightMeta = `Ánimo: ${moodText}  ·  Media: ${avg !== null ? `${avg.toFixed(1)}/10` : '—'}`;
        doc.text(rightMeta, pageWidth - margin - 3 - doc.getTextWidth(rightMeta), y + 4.4);

        y += 10;

        if (triggerLines.length > 0) {
          doc.setFont('helvetica', 'bold');
          doc.setFontSize(8.5);
          doc.setTextColor(51, 65, 85);
          triggerLines.forEach((line: string) => {
            ensureSpace(5);
            doc.text(line, margin + 3, y);
            y += 4.2;
          });
        }

        if (noteLines.length > 0) {
          doc.setFont('helvetica', 'normal');
          doc.setFontSize(8.5);
          doc.setTextColor(30, 41, 59);
          noteLines.forEach((line: string) => {
            ensureSpace(5);
            doc.text(line, margin + 3, y);
            y += 4.2;
          });
        }

        if (ratingsLine.length > 0) {
          y += 1;
          doc.setFont('helvetica', 'normal');
          doc.setFontSize(7.5);
          doc.setTextColor(100, 116, 139);
          ratingsLine.forEach((line: string) => {
            ensureSpace(5);
            doc.text(line, margin + 3, y);
            y += 3.8;
          });
        }

        y += 4;
      });
    }
  }

  // Page footer on all pages
  const totalPages = doc.getNumberOfPages();
  for (let i = 1; i <= totalPages; i++) {
    doc.setPage(i);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.5);
    doc.setTextColor(148, 163, 184);
    doc.text(
      `Eje Personal · Informe clínico confidencial`,
      margin,
      pageHeight - 10
    );
    const pageStr = `Página ${i} de ${totalPages}`;
    doc.text(pageStr, pageWidth - margin - doc.getTextWidth(pageStr), pageHeight - 10);
  }

  doc.save(`informe-constructivista-${getTodayIso()}.pdf`);
}
