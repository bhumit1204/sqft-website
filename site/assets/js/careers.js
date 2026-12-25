/* Careers: renders /data/careers.json → updates, open roles, Google JobPosting schema */
(function () {
  var d = document, script = d.currentScript;
  var src = script.getAttribute('data-src');
  var TYPES = { FULL_TIME: 'Full-time', PART_TIME: 'Part-time', INTERN: 'Internship', CONTRACTOR: 'Contract', TEMPORARY: 'Temporary' };
  var jobsEl = d.getElementById('jobs'), updEl = d.getElementById('updates'), filt = d.getElementById('job-filters');

  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function fmt(iso) { try { return new Date(iso + 'T00:00:00').toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }); } catch (e) { return iso; } }
  function today() { return new Date().toISOString().slice(0, 10); }
  function isNew(iso) { return (Date.now() - new Date(iso + 'T00:00:00')) / 864e5 < 14; }
  function list(a) { return (a || []).map(function (x) { return '<li>' + esc(x) + '</li>'; }).join(''); }

  fetch(src, { cache: 'no-cache' }).then(function (r) { return r.json(); }).then(function (data) {
    var s = data.settings || {}, wa = s.whatsapp || '919511911711', mail = s.applyEmail || '';
    var jobs = (data.jobs || []).filter(function (j) { return j.active !== false && (!j.validThrough || j.validThrough >= today()); });
    jobs.sort(function (a, b) { return (b.posted || '').localeCompare(a.posted || ''); });

    // Updates feed
    var ups = (data.updates || []).slice().sort(function (a, b) { return (b.date || '').localeCompare(a.date || ''); }).slice(0, 6);
    updEl.innerHTML = ups.length ? ups.map(function (u) {
      return '<article class="update rv in"><span class="tagx">' + esc(u.tag || 'Update') + '</span><time datetime="' + esc(u.date) + '">' + fmt(u.date) + '</time><h3>' + esc(u.title) + '</h3><p>' + esc(u.text) + '</p>' +
        (u.link ? '<a class="go" href="' + esc(u.link) + '" style="color:var(--gold);font-weight:600;font-size:.85rem">Read more →</a>' : '') + '</article>';
    }).join('') : '<p class="empty">No updates yet — check back soon.</p>';

    // Filters
    var depts = ['All'].concat(jobs.map(function (j) { return j.team || j.department; }).filter(function (v, i, a) { return v && a.indexOf(v) === i; }));
    filt.className = 'filters'; filt.innerHTML = depts.length > 2 ? depts.map(function (dp, i) { return '<button class="chip" aria-pressed="' + (i === 0) + '" data-d="' + esc(dp) + '">' + esc(dp) + '</button>'; }).join('') : '';
    var cnt = d.getElementById('job-count'); if (cnt) cnt.textContent = jobs.length;

    function render(dep) {
      var js = jobs.filter(function (j) { return !dep || dep === 'All' || (j.team || j.department) === dep; });
      if (!js.length) { jobsEl.innerHTML = '<div class="empty"><h3 style="margin-bottom:8px">No open roles right now</h3><p>We are always happy to meet good people. Send your CV and we will reach out when something fits.</p><p style="margin-top:18px"><a class="btn btn-gold" href="https://wa.me/' + wa + '?text=' + encodeURIComponent('Hello, I would like to share my CV for future openings at Square Foot Innovations.') + '" target="_blank" rel="noopener">Share your CV on WhatsApp</a></p></div>'; return; }
      jobsEl.innerHTML = js.map(function (j) {
        var msg = encodeURIComponent('Hello, I would like to apply for the ' + j.title + ' role' + (j.team ? ' (' + j.team + ')' : '') + ' at Square Foot Innovations.\nName:\nPhone:\nExperience:');
        return '<details class="job" id="' + esc(j.id) + '"><summary><div><h3>' + esc(j.title) + '</h3><div class="meta">' +
          (j.team ? '<span class="co">' + esc(j.team) + '</span>' : '') + (isNew(j.posted) ? '<span class="new">New</span>' : '') +
          '<span>' + esc(j.department || '') + '</span><span>' + esc(TYPES[j.type] || j.type || '') + '</span><span>' + esc(j.location || 'Sangli') + '</span>' +
          (j.experience ? '<span>' + esc(j.experience) + '</span>' : '') + (j.salary ? '<span>' + esc(j.salary) + '</span>' : '') +
          '</div></div><span class="plus" aria-hidden="true">+</span></summary><div class="body"><div><p>' + esc(j.summary) + '</p>' +
          (j.responsibilities && j.responsibilities.length ? '<h4>What you will do</h4><ul>' + list(j.responsibilities) + '</ul>' : '') +
          (j.requirements && j.requirements.length ? '<h4>What we are looking for</h4><ul>' + list(j.requirements) + '</ul>' : '') +
          '</div><aside class="apply"><b style="font-family:var(--serif);font-size:1.2rem;color:var(--green);font-weight:500">Apply for this role</b><small style="color:var(--muted)">Posted ' + fmt(j.posted) + (j.validThrough ? ' · Apply by ' + fmt(j.validThrough) : '') + '</small>' +
          '<a class="btn btn-gold" target="_blank" rel="noopener" href="https://wa.me/' + wa + '?text=' + msg + '">Apply on WhatsApp</a>' +
          (mail ? '<a class="btn btn-line" href="mailto:' + esc(mail) + '?subject=' + encodeURIComponent('Application: ' + j.title) + '">Email your CV</a>' : '') +
          '</aside></div></details>';
      }).join('');
      if (location.hash) { var t = d.getElementById(location.hash.slice(1)); if (t && t.tagName === 'DETAILS') { t.open = true; t.scrollIntoView({ block: 'center' }); } }
    }
    render();
    filt.addEventListener('click', function (e) {
      var b = e.target.closest('.chip'); if (!b) return;
      filt.querySelectorAll('.chip').forEach(function (c) { c.setAttribute('aria-pressed', c === b); });
      render(b.dataset.d);
    });

    // Google for Jobs structured data
    var org = { '@type': 'Organization', name: 'Square Foot Innovations', sameAs: location.origin + '/', logo: location.origin + '/assets/img/logo-512.png' };
    jobs.forEach(function (j) {
      var ld = {
        '@context': 'https://schema.org', '@type': 'JobPosting', title: j.title,
        description: '<p>' + esc(j.summary) + '</p>' + (j.responsibilities ? '<ul>' + list(j.responsibilities) + '</ul>' : '') + (j.requirements ? '<ul>' + list(j.requirements) + '</ul>' : ''),
        datePosted: j.posted, employmentType: j.type || 'FULL_TIME', hiringOrganization: org,
        identifier: { '@type': 'PropertyValue', name: 'Square Foot Innovations', value: j.id },
        directApply: false,
        jobLocation: { '@type': 'Place', address: { '@type': 'PostalAddress', streetAddress: 'F-10, 3rd Floor, Skyview Tower, College Corner', addressLocality: 'Sangli', addressRegion: 'Maharashtra', postalCode: '416416', addressCountry: 'IN' } }
      };
      if (j.validThrough) ld.validThrough = j.validThrough + 'T23:59';
      if (j.salaryMin) ld.baseSalary = { '@type': 'MonetaryAmount', currency: 'INR', value: { '@type': 'QuantitativeValue', minValue: j.salaryMin, maxValue: j.salaryMax || j.salaryMin, unitText: 'MONTH' } };
      var tag = d.createElement('script'); tag.type = 'application/ld+json'; tag.textContent = JSON.stringify(ld); d.head.appendChild(tag);
    });
  }).catch(function () {
    jobsEl.innerHTML = '<p class="empty">Openings could not be loaded. Please call +91 95119 11711.</p>';
  });
})();
