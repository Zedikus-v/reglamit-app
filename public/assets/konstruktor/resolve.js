(function (root, factory) {
  var api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.KonstruktorResolve = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  function byId(list, id) {
    if (!list || id == null || id === '') return null;
    for (var i = 0; i < list.length; i++) if (list[i].id === id) return list[i];
    return null;
  }

  function bySlug(list, slug) {
    if (!list || !slug) return null;
    for (var i = 0; i < list.length; i++) {
      if (list[i].slug === slug || list[i].id === slug) return list[i];
    }
    return null;
  }

  function resolve(data, s, i, p, io) {
    var sit = bySlug(data.situations, s);
    var proc = byId(data.processes, p);
    if (!sit || !proc) return null;
    var ind = null;
    if (i && i !== 'other') {
      ind = byId(data.industries, i);
      if (!ind) return null;
    } else if (i !== 'other' && i) {
      return null;
    }
    if (!i) return null;

    var notesMap = proc.industry_notes || {};
    var specific = ind && notesMap[ind.id] ? notesMap[ind.id].slice() : (notesMap.default || []).slice();
    var industryNotes = specific.concat(notesMap.general || []);
    var extra = null;
    if (proc.extra && proc.extra.text) {
      var show = proc.extra.show_for;
      var industryKey = ind ? ind.id : '';
      if (show === 'all' || (Array.isArray(show) && show.indexOf(industryKey) !== -1)) extra = proc.extra.text;
    }

    var caseId = (ind && ind.case_id) || proc.fallback_case_id || null;
    var industryId = ind ? ind.id : 'other';
    if ((industryId === 'legal-bfl' && caseId === 'insurance-docs') || (industryId === 'insurance' && caseId === 'legal-bfl')) {
      caseId = null;
    }
    var caseItem = caseId ? byId(data.cases, caseId) : null;

    var termMap = (sit.price && sit.price.term_by_process) || {};
    var term = termMap[proc.id] || termMap.default || null;
    if (!term) term = null;

    var preset = null;
    var presets = data.presets || [];
    for (var k = 0; k < presets.length; k++) {
      if (presets[k].situation_id === sit.id && presets[k].industry_id === (ind ? ind.id : null) && presets[k].process_id === proc.id) {
        preset = presets[k];
        break;
      }
    }

    var otherText = String(io || '').trim();
    var industryName = ind ? ind.name : ('Другая отрасль' + (otherText ? ': ' + otherText : ''));
    return {
      situation: sit,
      industry: ind,
      industryId: industryId,
      industryName: industryName,
      process: proc,
      otherText: otherText,
      title: sit.name + ' · ' + industryName + ' · ' + proc.name,
      pain: proc.pain,
      preset: preset,
      stagesIntro: sit.stages_intro,
      stages: proc.stages || [],
      automations: proc.automations || [],
      materials: proc.materials || [],
      reports: proc.reports || [],
      industryNotes: industryNotes,
      specifics: ind ? ind.specifics : null,
      extra: extra,
      scope: sit.scope || [],
      note: sit.note || null,
      caseItem: caseItem,
      price: {
        headline: sit.price.headline,
        disclaimer: sit.price.disclaimer,
        details: sit.price.details,
        term: term,
        priceNote: preset && preset.price_note ? preset.price_note : null
      },
      firstStep: sit.first_step,
      result: sit.result,
      next: proc.next || [],
      crossLayer: data.common.cross_layer,
      scriptsBadge: data.common.scripts_badge,
      noCaseText: data.common.no_case_text,
      terms: data.common.terms || []
    };
  }

  return { resolve: resolve, byId: byId, bySlug: bySlug };
});
