// Coordinates correspond to the supplied 1536 × 1024 sheet.
const labels = {
  'Andhra Pradesh': [
    'NTR Bharosa Pension Scheme', 'Annadata Sukhibhava', 'Thalliki Vandanam', 'Deepam 2.0', 'Stree Shakti Free Bus Travel',
    'Aarogyasri', 'Aadabidda Nidhi', 'Yuva Galam', 'Mana Badi Mana Bhavishyathu', 'Dokka Seethamma Mid-Day Meal',
    'Bala Sanjeevani', 'YSR Housing Scheme', 'YSR Rythu Bharosa', 'Pension Kanuka', 'Disabled Welfare Schemes',
    'Jagananna Vidya Deevena', 'Jagananna Cheyutha', 'Jagananna Arogya Suraksha', 'Jal Jeevan Mission AP', 'Mahila Shakti Scheme'
  ],
  Telangana: [
    'Rythu Bandhu', 'Rythu Bima', 'KCR Kit', 'KCR Pregnant Women Scheme', 'Kalyana Lakshmi & Shaadi Mubarak',
    'Aasara Pension Scheme', 'Indiramma Indlu', 'Indiramma Gas', 'Ration Card Scheme', 'Rajiv Aarogyasri',
    'Mana Ooru Mana Badi', 'Rythu Vedika', 'Telangana Scholarships', 'Gruha Jyothi', 'Mission Bhagiratha',
    'Differently Abled Pension', 'Women Empowerment Schemes', 'Mana Yuvatha', 'Telangana Free Bus Pass', 'Basti Dawakhana'
  ]
};
export const infographicLabels = {
  'Andhra Pradesh': [
    'NTR Bharosa Pension Scheme', 'Annadata Sukhibhava–PM Kisan', 'Thalliki Vandanam', 'Deepam 2.0', 'Stree Shakti – Free Bus Travel',
    'Aarogyasri', 'Aadabidda Nidhi', 'Yuva Galam / Unemployment Assistance Commitment', 'Mana Badi – Mana Bhavishyathu', 'Dokka Seethamma Mid-Day Meal Scheme',
    'Bala Sanjeevani', 'Aadarana', 'YSR Matsyakara Bharosa / Fishermen Support', 'Free Power for SC/ST Households', 'Free Power for Eligible Weavers',
    'Free Power for Eligible Barbers', 'Chandranna Bima', 'YSR Rythu Bharosa – Legacy', 'Amma Vodi – Legacy', 'Jagananna Vidya Deevena / Vasathi Deevena – Legacy'
  ],
  Telangana: [
    'Mahalakshmi – Free Bus Travel', 'Mahalakshmi – Subsidised LPG', 'Gruha Jyothi', 'Cheyutha / Rajiv Aarogyasri', 'Rythu Bharosa',
    'Rythu Bima', 'Indiramma Indlu', 'Indiramma Atmeeya Bharosa', 'Cheyutha Pensions', 'Kalyana Lakshmi',
    'Shaadi Mubarak', 'Rajiv Yuva Vikasam', 'Indiramma Family Life Insurance', 'Free Electricity for Agriculture', 'Kalyana Lakshmi / Shaadi Mubarak Disability Marriage Incentive',
    'Pre-Matric Scholarships', 'Post-Matric Scholarships', 'Economic Rehabilitation Scheme', 'Arogya Lakshmi / ICDS Nutrition Services', 'Bangaru Thalli – Legacy / Historical Programme'
  ]
};

// Artwork bounds exclude the printed titles and surrounding card borders.
export function artworkBounds(state, index, infographic) {
  const row = Math.floor(index / 5), col = index % 5;
  if (infographic) {
    const xs = [[21,309],[325,613],[627,904],[922,1216],[1237,1517]];
    const ys = state === 'Andhra Pradesh'
      ? [[55,151],[194,289],[328,417],[458,545]]
      : [[629,696],[734,799],[835,893],[928,982]];
    const [left, right] = xs[col], [top, rowBottom] = ys[row];
    const trim = state === 'Andhra Pradesh' ? {7: 281, 9: 281, 12: 413} : {14: 880, 18: 967, 19: 968};
    const bottom = Math.min(rowBottom, trim[index] ?? rowBottom);
    return [left, top, right-left, bottom-top];
  }
  const xs = state === 'Andhra Pradesh' ? [85,235,385,535,685] : [850,1000,1150,1300,1450];
  const [top, bottom] = [[308,405],[475,555],[632,716],[790,859]][row];
  return [xs[col]-65, top, 130, bottom-top];
}
const normalize = value => value.toLowerCase().replace(/[^a-z0-9]/g, '');

export function mountSchemeSheetImport(root, records, upload) {
  root.innerHTML = '<h3>Import from the supplied scheme sheet</h3><p>Select the original 1536 × 1024 PNG. Review each crop and its destination before uploading.</p><label>Sheet layout <select class="sheet-layout"><option value="infographic">Andhra &amp; Telangana Schemes Infographic</option><option value="original">Earlier welfare schemes sheet</option></select></label><input type="file" accept="image/png" aria-label="Scheme image sheet"><button class="btn sheet-select-matches" type="button" disabled>Select exact name matches</button><div class="sheet-rows"></div><button class="btn primary sheet-save" type="button" disabled>Upload selected images</button><p class="sheet-status" role="status"></p>';
  const file = root.querySelector('input'), list = root.querySelector('.sheet-rows');
  const layout = root.querySelector('.sheet-layout');
  const selectMatches = root.querySelector('.sheet-select-matches');
  const save = root.querySelector('.sheet-save'), status = root.querySelector('.sheet-status');
  let entries = [], generation = 0;
  async function previewSheet() {
    const current = ++generation;
    entries = []; list.replaceChildren(); save.disabled = true; selectMatches.disabled = true; status.textContent = '';
    if (!file.files[0]) return;
    let bitmap;
    try {
      bitmap = await createImageBitmap(file.files[0]);
      if (current !== generation || !root.isConnected) return;
      if (bitmap.width !== 1536 || bitmap.height !== 1024) throw Error('Use the original 1536 × 1024 sheet.');
      const infographic = layout.value === 'infographic';
      for (const [state, names] of Object.entries(infographic ? infographicLabels : labels)) {
        names.forEach((name, i) => {
          const [left, top, width, height] = artworkBounds(state, i, infographic);
          const row = document.createElement('div'); row.className = 'sheet-row';
          const canvas = document.createElement('canvas');
          canvas.width = width; canvas.height = height;
          canvas.getContext('2d').drawImage(bitmap, left, top, width, height, 0, 0, width, height);
          canvas.setAttribute('aria-label', name);
          const title = document.createElement('strong'); title.textContent = state + ' · ' + name;
          const select = document.createElement('select'); select.setAttribute('aria-label', 'Destination for ' + name);
          select.add(new Option('Choose matching scheme', ''));
          const stateRecords = records.filter(s => s.state === state);
          stateRecords.forEach(s => select.add(new Option(s.name, String(s.id))));
          const matches = stateRecords.filter(s => normalize(s.name) === normalize(name));
          if (matches.length === 1) select.value = String(matches[0].id);
          const check = document.createElement('input'); check.type = 'checkbox';
          const label = document.createElement('label'); label.append(check, ' Include');
          row.append(canvas, title, select, label); list.append(row);
          entries.push({canvas, select, check, name, matchId: matches.length === 1 ? String(matches[0].id) : ''});
        });
      }
      save.disabled = false;
      selectMatches.disabled = false;
      status.textContent = 'Select only verified matches. Unmatched images are left unassigned.';
    } catch (error) { status.textContent = error.message || 'Could not read this sheet.'; }
    finally { bitmap?.close(); }
  }
  file.addEventListener('change', previewSheet);
  layout.addEventListener('change', previewSheet);
  selectMatches.addEventListener('click', () => {
    entries.forEach(entry => {
      entry.check.checked = Boolean(entry.matchId);
      if (entry.matchId) entry.select.value = entry.matchId;
    });
    status.textContent = 'Exact name matches selected. Review them before uploading.';
  });
  save.addEventListener('click', async () => {
    const selected = entries.filter(e => e.check.checked);
    const ids = selected.map(e => e.select.value);
    if (!selected.length || ids.some(id => !id) || new Set(ids).size !== ids.length) {
      status.textContent = 'Choose a distinct destination for every included image.'; return;
    }
    const summary = selected.map(e => e.name + ' → ' + e.select.selectedOptions[0].textContent).join('\n');
    if (!confirm('Upload and link these images? Existing image links will be replaced.\n' + summary)) return;
    const controls = [...root.querySelectorAll('button,input,select')];
    controls.forEach(el => el.disabled = true);
    let completed = 0;
    try {
      for (const entry of selected) {
        if (!root.isConnected) break;
        status.textContent = 'Uploading ' + (completed + 1) + ' of ' + selected.length + '…';
        const blob = await new Promise(resolve => entry.canvas.toBlob(resolve, 'image/png'));
        if (!blob) throw Error('Could not prepare ' + entry.name);
        await upload(entry.select.value, blob);
        entry.check.checked = false; completed++;
      }
      status.textContent = completed + ' images uploaded and linked.';
    } catch (error) { status.textContent = completed + ' saved. ' + error.message; }
    finally { controls.forEach(el => el.disabled = false); }
  });
}
