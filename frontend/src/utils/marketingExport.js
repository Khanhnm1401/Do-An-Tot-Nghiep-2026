const downloadBlob = (filename, content, mime) => {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
};

const money = (n) =>
  n == null
    ? '—'
    : Number(n).toLocaleString('vi-VN', { style: 'currency', currency: 'VND' });

export const buildMarketingMarkdown = ({
  productName,
  aiStatus,
  analysis,
  plan,
  contents,
  compare,
}) => {
  const lines = [];
  const now = new Date().toLocaleString('vi-VN');
  lines.push(`# Phụ lục AI Marketing — GlowSkin`);
  lines.push('');
  lines.push(`- Thời gian xuất: ${now}`);
  lines.push(`- Sản phẩm: ${productName || '—'}`);
  lines.push(
    `- Chế độ AI: ${aiStatus?.mode || '—'} (${aiStatus?.model || analysis?.model || plan?.model || '—'})`,
  );
  lines.push('');

  if (analysis?.result) {
    lines.push(`## 1. Phân tích sản phẩm`);
    lines.push(`- Model: \`${analysis.model}\``);
    lines.push(`- RAG chunks: **${analysis.ragUsed ?? 0}**`);
    if (analysis.groundedness != null) {
      lines.push(`- Groundedness: **${analysis.groundedness}%**`);
    }
    lines.push('');
    lines.push(analysis.result.summary || '');
    lines.push('');
    lines.push(`### Điểm mạnh`);
    for (const s of analysis.result.strengths || []) lines.push(`- ${s}`);
    lines.push('');
    lines.push(`### Điểm yếu`);
    for (const s of analysis.result.weaknesses || []) lines.push(`- ${s}`);
    lines.push('');
    lines.push(`**USP:** ${analysis.result.usp || '—'}`);
    lines.push('');
    lines.push(
      `**Khách mục tiêu:** ${analysis.result.targetCustomer?.ageRange || ''} · ${analysis.result.targetCustomer?.gender || ''}`,
    );
    lines.push('');
  }

  if (plan?.result) {
    lines.push(`## 2. Kế hoạch marketing`);
    lines.push(`- Model: \`${plan.model}\``);
    lines.push(`- RAG chunks: **${plan.ragUsed ?? 0}**`);
    if (plan.campaignId) lines.push(`- Campaign ID: ${plan.campaignId}`);
    lines.push('');
    lines.push(`**SMART goal:** ${plan.result.smartGoal || '—'}`);
    lines.push('');
    if (plan.result.persona) {
      lines.push(
        `**Persona:** ${plan.result.persona.name || ''} — ${plan.result.persona.description || ''}`,
      );
      lines.push('');
    }
    lines.push(`### Phân bổ ngân sách`);
    for (const b of plan.result.budgetAllocation || []) {
      lines.push(`- ${b.channel}: ${money(b.amount)}${b.note ? ` (${b.note})` : ''}`);
    }
    lines.push('');
    lines.push(`### Lịch nội dung`);
    lines.push(`| Ngày | Kênh | Chủ đề |`);
    lines.push(`| --- | --- | --- |`);
    for (const row of plan.result.contentCalendar || []) {
      lines.push(
        `| ${row.date || ''} | ${row.channel || ''} | ${row.topic || ''} |`,
      );
    }
    lines.push('');
    lines.push(`### KPI`);
    for (const k of plan.result.kpis || []) {
      lines.push(`- ${k.name}: ${k.target}`);
    }
    lines.push('');
  }

  if (contents?.result?.versions?.length) {
    lines.push(`## 3. Nội dung quảng cáo`);
    lines.push(`- Model: \`${contents.model}\``);
    lines.push(`- RAG chunks: **${contents.ragUsed ?? 0}**`);
    lines.push('');
    contents.result.versions.forEach((v, i) => {
      lines.push(`### Phiên bản ${i + 1}: ${v.title || ''}`);
      lines.push('');
      lines.push(v.body || '');
      lines.push('');
      if (v.cta) lines.push(`**CTA:** ${v.cta}`);
      if (v.hook) lines.push(`**Hook:** ${v.hook}`);
      if (v.hashtags?.length) lines.push(`**Hashtags:** ${v.hashtags.join(' ')}`);
      lines.push('');
    });
  }

  if (compare?.rows?.length) {
    lines.push(`## 4. Bảng so sánh RAG vs No-RAG`);
    lines.push('');
    lines.push(
      `- TB groundedness +RAG: **${compare.summary?.avgGroundednessWithRag}%**`,
    );
    lines.push(
      `- TB groundedness no-RAG: **${compare.summary?.avgGroundednessWithoutRag}%**`,
    );
    lines.push(
      `- RAG thắng: **${compare.summary?.ragWins}/${compare.summary?.productCount}**`,
    );
    lines.push('');
    lines.push(
      `| SP | Brand | Chunks | Grounded +RAG | Grounded no-RAG | Δ | Thắng |`,
    );
    lines.push(`| --- | --- | ---: | ---: | ---: | ---: | --- |`);
    for (const r of compare.rows) {
      lines.push(
        `| ${r.productName} | ${r.brand || ''} | ${r.withRag?.ragUsed ?? 0} | ${r.withRag?.groundedness}% | ${r.withoutRag?.groundedness}% | ${r.deltaGroundedness} | ${r.winner === 'with_rag' ? 'RAG' : 'No-RAG'} |`,
      );
    }
    lines.push('');
  }

  lines.push(`---`);
  lines.push(`*Xuất từ GlowSkin Admin · AI Marketing*`);
  return lines.join('\n');
};

export const downloadMarketingMarkdown = (payload, filename) => {
  const md = buildMarketingMarkdown(payload);
  const safe =
    filename ||
    `glowskin-ai-marketing-${new Date().toISOString().slice(0, 10)}.md`;
  downloadBlob(safe, md, 'text/markdown;charset=utf-8');
  return md;
};

/** Mở cửa sổ in → Save as PDF (trình duyệt) */
export const printMarketingPdf = (payload) => {
  const md = buildMarketingMarkdown(payload);
  const htmlBody = md
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/^### (.*)$/gm, '<h3>$1</h3>')
    .replace(/^## (.*)$/gm, '<h2>$1</h2>')
    .replace(/^# (.*)$/gm, '<h1>$1</h1>')
    .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
    .replace(/`([^`]+)`/g, '<code>$1</code>')
    .replace(/^- (.*)$/gm, '<li>$1</li>')
    .replace(/(<li>.*<\/li>\n?)+/g, (m) => `<ul>${m}</ul>`)
    .replace(/^\|(.+)\|$/gm, (row, inner) => {
      if (/^\s*:?---/.test(inner)) return '';
      const cells = inner.split('|').map((c) => c.trim());
      if (!cells.length) return '';
      return `<tr>${cells.map((c) => `<td>${c}</td>`).join('')}</tr>`;
    })
    .replace(/(<tr>.*<\/tr>\n?)+/g, (m) => `<table border="1" cellpadding="6" cellspacing="0" style="border-collapse:collapse;width:100%;font-size:12px">${m}</table>`)
    .replace(/\n{2,}/g, '<br/><br/>')
    .replace(/\n/g, '<br/>');

  // Không truyền noopener/noreferrer vì trình duyệt mới sẽ trả null khiến không ghi được nội dung in
  const w = window.open('', '_blank', 'width=900,height=700');
  if (!w) throw new Error('Trình duyệt chặn popup — cho phép popup để xuất PDF');
  w.document.write(`<!DOCTYPE html><html><head><title>GlowSkin AI Marketing</title>
    <style>
      body{font-family:Segoe UI,Arial,sans-serif;color:#3d2c28;padding:24px;line-height:1.5;max-width:860px;margin:0 auto}
      h1,h2,h3{color:#8b6358}
      table{margin:12px 0}
      code{background:#f5efe9;padding:1px 4px;border-radius:4px}
      @media print{body{padding:0}}
    </style></head><body>${htmlBody}
    <script>window.onload=function(){window.print()}<\/script>
    </body></html>`);
  w.document.close();
  try {
    w.opener = null;
  } catch {
    /* ignore */
  }
};
