const SUPABASE_URL = 'https://jwsvfrqjmklanrcwviyr.supabase.co';const SUPABASE_PUBLISHABLE_KEY = 'sb_publishable_SJ4ZYyJa0oCnPygbUPTiHw_-MXnOANX';

(async function () {
  const { createClient } = await import(
    'https://esm.sh/@supabase/supabase-js@2'
  );

  const supabase = createClient(
    SUPABASE_URL,
    SUPABASE_PUBLISHABLE_KEY
  );

  window.manjazSupabase = supabase;

  const state = {
    user: null,
    role: 'guest',
    profile: null,
    works: [],
    editRequests: [],
    adminStatusFilter: 'all',
    adminCategoryFilter: 'all',
    targetSection: 'works'
  };

  /* =========================
     أدوات عامة
  ========================= */

  const $ = (selector) => document.querySelector(selector);

  function escapeHTML(value) {
    return String(value ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#039;');
  }

  // تصغير صور المنجز قبل رفعها لتسريع ظهورها على البطاقات.
  async function optimizeAchievementImage(file) {
    if (!file || !file.type?.startsWith('image/')) return file;
    try {
      const bitmap = await createImageBitmap(file);
      const maxSide = 1400;
      const scale = Math.min(1, maxSide / Math.max(bitmap.width, bitmap.height));
      if (scale === 1 && file.size < 350 * 1024) {
        bitmap.close?.();
        return file;
      }
      const canvas = document.createElement('canvas');
      canvas.width = Math.max(1, Math.round(bitmap.width * scale));
      canvas.height = Math.max(1, Math.round(bitmap.height * scale));
      const context = canvas.getContext('2d', { alpha: false });
      if (!context) {
        bitmap.close?.();
        return file;
      }
      context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
      bitmap.close?.();
      const blob = await new Promise(resolve => canvas.toBlob(resolve, 'image/webp', 0.82));
      if (!blob || blob.size >= file.size) return file;
      const baseName = file.name.replace(/\.[^.]+$/, '') || 'achievement-cover';
      return new File([blob], baseName + '.webp', { type: 'image/webp', lastModified: Date.now() });
    } catch (error) {
      console.warn('تعذر تحسين الصورة، سيتم رفع الأصل:', error);
      return file;
    }
  }

  let aboutSettings = {
    banner_url: '',
    banner_background_url: '',
    banner_portrait_url: '',
    banner_title: 'الثانوية الخامسة بمكة المكرمة',
    banner_kicker: 'عن مدرستي | بوابة منجز',
    banner_subtitle: 'نحتفي بمنجزات طالباتنا ومعلماتنا، ونوثّق أثر التعليم والإبداع والشراكة المجتمعية.',
    banner_date: 'عام دراسي حافل بالإنجاز',
    banner_time: 'تعليم متميز وتعلّم فاعل',
    banner_location: 'مكة المكرمة',
    banner_primary_text: 'استعرضي منجزات المدرسة',
    banner_primary_url: '#works',
    banner_secondary_text: 'اكتشفي المدرسة',
    banner_secondary_url: '#home',
    banner_features: [
      { icon: '✦', text: 'تعليم وتعلّم' },
      { icon: '⌁', text: 'رعاية وتوجيه' },
      { icon: '↗', text: 'نشاط وابتكار' },
      { icon: '◎', text: 'شراكة مجتمعية' }
    ],
    vision: '',
    mission: '',
    students: '',
    education_type: 'عام',
    founded: '1428هـ',
    staff: []
  };

  function renderAboutSettings() {
    const logo = document.querySelector('.school-logo');
    if (logo) {
      if (aboutSettings.logo_url) logo.innerHTML = `<img src="${escapeHTML(aboutSettings.logo_url)}" alt="شعار المدرسة" style="width:100%;height:100%;object-fit:contain;border-radius:inherit">`;
      else logo.textContent = 'شعار';
    }
    const banner = $('#aboutBanner');
    const bannerImage = $('#aboutBannerImage');
    const backgroundUrl = aboutSettings.banner_background_url || aboutSettings.banner_url || '';
    if (bannerImage) {
      if (backgroundUrl) { bannerImage.src = backgroundUrl; bannerImage.hidden = false; }
      else { bannerImage.removeAttribute('src'); bannerImage.hidden = true; }
    }
    if (banner) banner.hidden = false;
    $('#aboutHeroTitle').textContent = aboutSettings.banner_title || 'منجزات تصنع المستقبل';
    $('#aboutHeroKicker').textContent = aboutSettings.banner_kicker || 'الثانوية الخامسة بمكة المكرمة';
    $('#aboutHeroSubtitle').textContent = aboutSettings.banner_subtitle || 'نحو تعليم متميز، وبيئة محفزة، وأثر مستدام.';
    $('#aboutHeroDate').textContent = aboutSettings.banner_date || 'عام دراسي متميز';
    $('#aboutHeroTime').textContent = aboutSettings.banner_time || 'تعلم وإبداع';
    $('#aboutHeroLocation').textContent = aboutSettings.banner_location || 'مكة المكرمة';
    const portrait = $('#aboutHeroPortrait');
    const portraitPlaceholder = $('#aboutHeroPortraitPlaceholder');
    if (portrait && aboutSettings.banner_portrait_url) { portrait.src = aboutSettings.banner_portrait_url; portrait.hidden = false; if (portraitPlaceholder) portraitPlaceholder.hidden = true; }
    else { if (portrait) { portrait.hidden = true; portrait.removeAttribute('src'); } if (portraitPlaceholder) portraitPlaceholder.hidden = false; }
    const safeBannerHref = value => { const href = String(value || '').trim(); return href.startsWith('#') || href.startsWith('https://') || href.startsWith('http://') ? href : '#works'; };
    const primary = $('#aboutHeroPrimary');
    const secondary = $('#aboutHeroSecondary');
    if (primary) { primary.textContent = aboutSettings.banner_primary_text || 'استعرضي المنجزات'; primary.href = safeBannerHref(aboutSettings.banner_primary_url || '#works'); const arrow = document.createElement('span'); arrow.textContent = '←'; primary.appendChild(arrow); }
    if (secondary) { secondary.textContent = aboutSettings.banner_secondary_text || 'اكتشفي المدرسة'; secondary.href = safeBannerHref(aboutSettings.banner_secondary_url || '#home'); }
    const featureGrid = $('#aboutHeroFeatures');
    if (featureGrid) {
      const features = Array.isArray(aboutSettings.banner_features) ? aboutSettings.banner_features : [];
      const defaults = [{icon:'✦',text:'تعليم متميز'},{icon:'⌁',text:'أثر مستدام'},{icon:'↗',text:'ابتكار وتمكين'},{icon:'◎',text:'شراكة مجتمعية'}];
      featureGrid.innerHTML = (features.length ? features : defaults).slice(0,4).map(item => '<div><b>' + escapeHTML(item.icon || '✦') + '</b><span>' + escapeHTML(item.text || '') + '</span></div>').join('');
    }
    $('#aboutVisionText').textContent = aboutSettings.vision || 'لم تُضف الرؤية بعد.';
    $('#aboutMissionText').textContent = aboutSettings.mission || 'لم تُضف الرسالة بعد.';
    $('#aboutStudentsStat').textContent = aboutSettings.students !== '' && aboutSettings.students != null ? aboutSettings.students : '—';
    $('#aboutEducationStat').textContent = aboutSettings.education_type || '—';
    $('#aboutFoundedStat').textContent = aboutSettings.founded || '—';
    const staffGrid = $('#aboutStaffGrid');
    if (staffGrid) {
      const staff = Array.isArray(aboutSettings.staff) ? aboutSettings.staff : [];
      staffGrid.innerHTML = staff.length
        ? staff.map(item => `<article class="about-staff-item"><span>${escapeHTML(item.title)}</span><strong>${escapeHTML(item.count || '—')}</strong></article>`).join('')
        : '<p>لم تُضف بيانات الكادر المدرسي والإداري بعد.</p>';
    }

    if (state.role === 'admin') {
      $('#aboutHeroTitleInput').value = aboutSettings.banner_title || '';
      $('#aboutHeroKickerInput').value = aboutSettings.banner_kicker || '';
      $('#aboutHeroSubtitleInput').value = aboutSettings.banner_subtitle || '';
      $('#aboutHeroDateInput').value = aboutSettings.banner_date || '';
      $('#aboutHeroTimeInput').value = aboutSettings.banner_time || '';
      $('#aboutHeroLocationInput').value = aboutSettings.banner_location || '';
      $('#aboutHeroPrimaryTextInput').value = aboutSettings.banner_primary_text || '';
      $('#aboutHeroPrimaryUrlInput').value = aboutSettings.banner_primary_url || '#works';
      $('#aboutHeroSecondaryTextInput').value = aboutSettings.banner_secondary_text || '';
      $('#aboutHeroSecondaryUrlInput').value = aboutSettings.banner_secondary_url || '#home';
      $('#aboutHeroFeaturesInput').value = (Array.isArray(aboutSettings.banner_features) ? aboutSettings.banner_features : []).map(item => (item.icon || '✦') + ' | ' + (item.text || '')).join('\n');
      $('#aboutVisionInput').value = aboutSettings.vision || '';
      $('#aboutMissionInput').value = aboutSettings.mission || '';
      $('#aboutStudentsInput').value = aboutSettings.students ?? '';
      $('#aboutEducationInput').value = aboutSettings.education_type || '';
      $('#aboutFoundedInput').value = aboutSettings.founded || '';
      $('#aboutStaffInput').value = (Array.isArray(aboutSettings.staff) ? aboutSettings.staff : []).map(item => `${item.title} | ${item.count || ''}`).join('\n');
    }
  }

  async function loadAboutSettings() {
    const { data, error } = await supabase
      .from('site_settings')
      .select('value')
      .eq('key', 'about_page')
      .maybeSingle();

    if (error) {
      console.warn('تعذر تحميل إعدادات صفحة عن المدرسة:', error);
    } else if (data?.value && typeof data.value === 'object') {
      aboutSettings = { ...aboutSettings, ...data.value };
      // Replace legacy event-template copy with school-specific copy, without touching uploaded images or other About-page settings.
      const legacyText = [aboutSettings.banner_title, aboutSettings.banner_kicker, aboutSettings.banner_subtitle].join(' ').toLowerCase();
      if (/business game changer|corprights|10 days to go|empowering educators|2025/.test(legacyText)) {
        aboutSettings = {
          ...aboutSettings,
          banner_title: 'الثانوية الخامسة بمكة المكرمة',
          banner_kicker: 'عن مدرستي | بوابة منجز',
          banner_subtitle: 'نحتفي بمنجزات طالباتنا ومعلماتنا، ونوثّق أثر التعليم والإبداع والشراكة المجتمعية.',
          banner_date: aboutSettings.banner_date && !/2025|10 days/i.test(aboutSettings.banner_date) ? aboutSettings.banner_date : 'عام دراسي حافل بالإنجاز',
          banner_time: aboutSettings.banner_time || 'تعليم متميز وتعلّم فاعل',
          banner_location: 'مكة المكرمة',
          banner_primary_text: 'استعرضي منجزات المدرسة',
          banner_primary_url: '#works',
          banner_secondary_text: 'تعرّفي على المدرسة',
          banner_secondary_url: '#about',
          banner_features: [
            { icon: '✦', text: 'تعليم وتعلّم' },
            { icon: '⌁', text: 'رعاية وتوجيه' },
            { icon: '↗', text: 'نشاط وابتكار' },
            { icon: '◎', text: 'شراكة مجتمعية' }
          ]
        };
      }
    }
    renderAboutSettings();
  }

  const aboutSettingsForm = $('#aboutSettingsForm');
  if (aboutSettingsForm) {
    aboutSettingsForm.addEventListener('submit', async event => {
      event.preventDefault();
      if (state.role !== 'admin') {
        alert('هذه الإعدادات متاحة للمديرة فقط.');
        return;
      }
      const button = $('#saveAboutSettings');
      const message = $('#aboutSettingsMessage');
      button.disabled = true;
      message.textContent = 'جارٍ الحفظ...';
      try {
        const uploadSchoolImage = async (inputId, existingUrl, folder, sizeLabel) => {
          const file = $('#' + inputId).files?.[0];
          if (!file) return existingUrl || '';
          if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
            throw new Error('اختاري صورة JPG أو PNG أو WebP.');
          }
          if (file.size > 10 * 1024 * 1024) {
            throw new Error('حجم ' + sizeLabel + ' يتجاوز 10 ميجابايت.');
          }
          const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, '_');
          const path = folder + '/' + crypto.randomUUID() + '-' + safeName;
          const { error: uploadError } = await supabase.storage
            .from('school-assets')
            .upload(path, file, { contentType: file.type, upsert: false });
          if (uploadError) throw uploadError;
          const { data: publicUrlData } = supabase.storage.from('school-assets').getPublicUrl(path);
          return publicUrlData?.publicUrl || '';
        };
        const logoUrl = await uploadSchoolImage('schoolLogoFile', aboutSettings.logo_url, 'school/logo', 'شعار المدرسة');
        const backgroundUrl = await uploadSchoolImage('aboutBannerFile', aboutSettings.banner_background_url || aboutSettings.banner_url, 'about/banner', 'صورة الخلفية');
        const portraitUrl = await uploadSchoolImage('aboutHeroPortraitFile', aboutSettings.banner_portrait_url, 'about/portrait', 'الصورة الرئيسية');

        const featureLines = $('#aboutHeroFeaturesInput').value.split('\\n').map(line => {
          const parts = line.split('|');
          return { icon: (parts[0] || '✦').trim(), text: parts.slice(1).join('|').trim() };
        }).filter(item => item.text).slice(0, 4);

        const nextSettings = {
          logo_url: logoUrl,
          banner_url: backgroundUrl,
          banner_background_url: backgroundUrl,
          banner_portrait_url: portraitUrl,
          banner_title: $('#aboutHeroTitleInput').value.trim(),
          banner_kicker: $('#aboutHeroKickerInput').value.trim(),
          banner_subtitle: $('#aboutHeroSubtitleInput').value.trim(),
          banner_date: $('#aboutHeroDateInput').value.trim(),
          banner_time: $('#aboutHeroTimeInput').value.trim(),
          banner_location: $('#aboutHeroLocationInput').value.trim(),
          banner_primary_text: $('#aboutHeroPrimaryTextInput').value.trim(),
          banner_primary_url: $('#aboutHeroPrimaryUrlInput').value.trim() || '#works',
          banner_secondary_text: $('#aboutHeroSecondaryTextInput').value.trim(),
          banner_secondary_url: $('#aboutHeroSecondaryUrlInput').value.trim() || '#home',
          banner_features: featureLines,
          vision: $('#aboutVisionInput').value.trim(),
          mission: $('#aboutMissionInput').value.trim(),
          students: $('#aboutStudentsInput').value.trim(),
          education_type: $('#aboutEducationInput').value.trim(),
          founded: $('#aboutFoundedInput').value.trim(),
          staff: $('#aboutStaffInput').value.split('\n').map(line => {
            const [title, count = ''] = line.split('|');
            return { title: (title || '').trim(), count: count.trim() };
          }).filter(item => item.title)
        };
        const { error: saveError } = await supabase
          .from('site_settings')
          .upsert({
            key: 'about_page',
            value: nextSettings,
            updated_by: state.user.id,
            updated_at: new Date().toISOString()
          }, { onConflict: 'key' });
        if (saveError) throw saveError;
        aboutSettings = nextSettings;
        renderAboutSettings();
        $('#schoolLogoFile').value = '';
        $('#aboutBannerFile').value = '';
        $('#aboutHeroPortraitFile').value = '';
        message.textContent = 'تم حفظ الشعار وبيانات صفحة عن المدرسة والبنر.';
      } catch (error) {
        console.error(error);
        message.textContent = error.message || 'تعذر حفظ الإعدادات.';
      } finally {
        button.disabled = false;
      }
    });
  }

  function statusLabel(status) {
    const labels = { published: 'معتمد', approved: 'معتمد', pending: 'قيد المراجعة', under_review: 'قيد المراجعة', needs_edit: 'بحاجة إلى تعديل', rejected: 'غير معتمد' };
    return labels[status] || status || 'قيد المراجعة';
  }
  function statusClass(status) {
    if (status === 'published' || status === 'approved') return 'status-approved';
    if (status === 'needs_edit' || status === 'rejected') return 'status-revision';
    return 'status-pending';
  }

  const categorySectionMap = {
    'منجز': 'works',
    'تدريس': 'lessons',
    'توجيه طلابي': 'guidance',
    'نشاط طلابي': 'awards',
    'شراكة': 'partners',
    'نواتج تعلم': 'reports',
    'قيم': 'identity',
    'أولياء الأمور': 'family',
    'وعي فكري': 'intellectual-awareness',
    'ورش': 'workshops',
    'ورشة تدريبية': 'workshops',
    'التعليم عن بعد': 'distance-learning',
    'بحوث إجرائية': 'action-research'
  };

  function categoryToSection(category) {
    return categorySectionMap[String(category || '').trim()] || '';
  }

  // القسم الذي بدأت منه الإضافة هو الذي يحدد مكان العرض؛ تغيير المجال لا ينقل المنجز تلقائيًا.

  // فتح نموذج الإضافة من القسم مع تحديد مجاله مسبقًا.
  document.addEventListener('click', event => {
    const button = event.target.closest('[data-section-add]');
    if (!button) return;
    event.preventDefault();
    const category = button.dataset.sectionAdd;
    const sectionId = button.dataset.sectionId || 'works';
    state.targetSection = sectionId;
    const sectionInput = $('#achievementSection');
    if (sectionInput) sectionInput.value = sectionId;
    const categoryInput = $('#category');
    if (categoryInput) categoryInput.value = category;
    if (sectionInput) sectionInput.value = sectionId || categoryToSection(category) || 'works';
    setActionResearchMode(sectionId === 'action-research');
    setDistanceLearningMode(sectionId === 'distance-learning');
    goToPage('add');
  });

  /* =========================
     الأقسام الرئيسية
  ========================= */

  const sections = [
    ['منجزات نوعية مستدامة', '▤', '#works', '#add', 'إضافة', null, 'منجز'],
    ['ورش تدريبية تطويرية', '▧', '#workshops', '#workshops', 'إضافة', 'workshops'],
    ['تعليم متميز وتعلم فاعل', '▣', '#lessons', '#lessons', 'إضافة', null, 'تدريس'],
    ['نشاط طلابي متميز', '◇', '#awards', '#awards', 'إضافة', null, 'نشاط طلابي'],
    ['شراكة مجتمعية فاعلة', '◎', '#partners', '#partners', 'إضافة', null, 'شراكة'],
    ['نتائج التعلم نحو التميز والإتقان', '◔', '#reports', '#reports', 'إضافة', null, 'نواتج تعلم'],
    ['رعاية وتوجيه طلابي متميز', '♧', '#guidance', '#guidance', 'إضافة', null, 'توجيه طلابي'],
    ['هوية وطنية راسخة', '◇', '#identity', '#identity', 'إضافة', null, 'قيم'],
    ['تواصل أسري فعال', '◎', '#family', '#family', 'إضافة', null, 'أولياء الأمور'],
    ['الوعي الفكري', '✧', '#intellectual-awareness', '#intellectual-awareness', 'إضافة شاهد', null, 'وعي فكري'],
    ['التعليم عن بعد', '▣', '#distance-learning', '#distance-learning', 'إضافة ملف', null, 'التعليم عن بعد'],
    ['بحوث إجرائية', '▤', '#action-research', '#action-research', 'إضافة بحث', null, 'بحوث إجرائية']
  ];

  const homeSections = $('#homeSections');

  if (homeSections) {
    homeSections.innerHTML = `
      <article class="section-card">
        <h2><span>▦</span>قياس أثر البرامج</h2>
        <div class="section-actions">
          <a class="outline" href="#impact">استعراض</a>
        </div>
      </article>
    ` + sections.map(s => `
      <article class="section-card">
        <h2><span>${s[1]}</span>${s[0]}</h2>
        <div class="section-actions">
          <a class="outline" href="${s[2]}" ${s[5] === 'workshops' ? 'data-workshop-view' : ''}>استعراض</a>
          <a class="fill" href="${s[3]}" ${s[5] === 'workshops' ? 'data-workshop-add' : (s[6] ? `data-section-add="${s[6]}" data-section-id="${s[2].slice(1)}"` : '')}>${s[4]}</a>
        </div>
      </article>
    `).join('');

    homeSections.addEventListener('click', event => {
      const addWorkshop = event.target.closest('[data-workshop-add]');
      const viewWorkshops = event.target.closest('[data-workshop-view]');

      if (addWorkshop) {
        event.preventDefault();
        const category = $('#category');
        if (category) category.value = 'ورشة تدريبية';
        goToPage('workshops');
        document.querySelector('#newWorkshopBtn')?.click();
      } else if (viewWorkshops) {
        event.preventDefault();
        goToPage('workshops');
      }
    });
  }

  /* =========================
     نظام التنقل
  ========================= */

  const pages = [...document.querySelectorAll('.page')];
  const navLinks = [...document.querySelectorAll('nav a')];

  function showPage(id) {
    const allowedAdminPage =
      (id === 'admin' || id === 'dashboard' || id === 'settings') &&
      state.role !== 'admin';

    if (allowedAdminPage) {
      id = 'home';
    }

    pages.forEach(page => {
      page.classList.toggle('active-page', page.id === id);
    });

    navLinks.forEach(link => {
      link.classList.toggle(
        'active',
        link.getAttribute('href') === '#' + id
      );
    });

    const sidebar = $('#sidebar');

    if (sidebar) {
      sidebar.classList.remove('open');
    }

    window.scrollTo({
      top: 0,
      behavior: 'smooth'
    });
  }

  function goToPage(id) {
    location.hash = id;
  }

  window.addEventListener('hashchange', () => {
    showPage(location.hash.slice(1) || 'home');
  });

  navLinks.forEach(link => {
    link.addEventListener('click', e => {
      const id = link.getAttribute('href').slice(1);

      if (
        (id === 'admin' || id === 'dashboard' || id === 'settings') &&
        state.role !== 'admin'
      ) {
        e.preventDefault();
        return;
      }

      e.preventDefault();
      location.hash = id;
    });
  });

  const menuButton = $('#menu');

  if (menuButton) {
    menuButton.addEventListener('click', () => {
      $('#sidebar')?.classList.toggle('open');
    });
  }

  /* =========================
     واجهة تسجيل الدخول
  ========================= */

  const authStyle = document.createElement('style');

  authStyle.textContent = `
    .manjaz-auth-box {
      display:flex;
      align-items:center;
      gap:8px;
      flex-wrap:wrap;
    }

    .manjaz-auth-btn {
      border:0;
      border-radius:10px;
      padding:9px 14px;
      cursor:pointer;
      font-family:inherit;
      font-size:14px;
    }

    .manjaz-login-btn {
      background:#1f2937;
      color:#fff;
    }

    .manjaz-logout-btn {
      background:#eee;
      color:#222;
    }

    .manjaz-user-name {
      font-size:13px;
      color:#555;
      max-width:220px;
      overflow:hidden;
      text-overflow:ellipsis;
      white-space:nowrap;
    }

    .manjaz-auth-modal {
      position:fixed;
      inset:0;
      background:rgba(0,0,0,.55);
      display:flex;
      align-items:center;
      justify-content:center;
      z-index:99999;
      padding:20px;
    }

    .manjaz-auth-modal[hidden] {
      display:none;
    }

    .manjaz-auth-card {
      width:min(430px,100%);
      background:#fff;
      border-radius:18px;
      padding:25px;
      box-shadow:0 20px 60px rgba(0,0,0,.25);
      direction:rtl;
    }

    .manjaz-auth-card h2 {
      margin-top:0;
      margin-bottom:8px;
    }

    .manjaz-auth-card p {
      color:#666;
      font-size:14px;
      line-height:1.7;
    }

    .manjaz-auth-card label {
      display:block;
      margin:13px 0;
      font-size:14px;
    }

    .manjaz-auth-card input {
      width:100%;
      box-sizing:border-box;
      margin-top:6px;
      padding:11px;
      border:1px solid #ddd;
      border-radius:9px;
      font-family:inherit;
    }

    .manjaz-auth-submit {
      width:100%;
      border:0;
      padding:12px;
      border-radius:10px;
      background:#1f2937;
      color:#fff;
      cursor:pointer;
      font-family:inherit;
      margin-top:8px;
    }

    .manjaz-auth-switch {
      border:0;
      background:none;
      color:#555;
      cursor:pointer;
      font-family:inherit;
      margin-top:12px;
      text-decoration:underline;
    }

    .manjaz-auth-close {
      float:left;
      border:0;
      background:none;
      font-size:22px;
      cursor:pointer;
    }

    .manjaz-auth-message {
      margin-top:12px;
      font-size:13px;
      line-height:1.7;
    }

    .manjaz-auth-error {
      color:#b42318;
    }

    .manjaz-auth-success {
      color:#087443;
    }

    .admin-delete-btn {
      border:0;
      border-radius:8px;
      padding:7px 10px;
      cursor:pointer;
      background:#f3d6d6;
      color:#8b1e1e;
      font-family:inherit;
      margin-top:10px;
    }

    .admin-manager {
      margin-top:25px;
    }

    .admin-manager-list {
      display:grid;
      gap:12px;
      margin-top:15px;
    }

    .admin-manager-item {
      padding:15px;
      border:1px solid #ddd;
      border-radius:12px;
      background:#fff;
    }

    .admin-manager-item h4 {
      margin:0 0 6px;
    }

    .admin-manager-item small {
      color:#777;
    }
  `;

  authStyle.textContent += `
    .status-badge{display:inline-block;margin:8px 5px;padding:5px 10px;border-radius:20px;font-size:12px;font-weight:700}
    .status-approved{background:#e2f5e9;color:#17663a}.status-pending{background:#fff2d8;color:#8a5a00}.status-revision{background:#fde7e7;color:#9d2525}
    .admin-review-actions{display:flex;gap:8px;flex-wrap:wrap;margin-top:12px}.admin-status-btn{border:0;border-radius:8px;padding:8px 11px;cursor:pointer;font-family:inherit}
    .admin-status-btn.approve{background:#dff4e5;color:#17663a}.admin-status-btn.revise{background:#fff0d5;color:#875500}
  `;
  authStyle.textContent += `
    .admin-work-details{margin-top:12px;border-top:1px solid #e7e7e7;padding-top:10px}
    .admin-category-filter{display:flex;align-items:center;gap:10px;margin:12px 0}
    .admin-category-filter select,.admin-work-actions select{padding:8px;border:1px solid #ccc;border-radius:8px;font:inherit;background:#fff}
    .admin-work-actions{display:flex;gap:8px;align-items:end;flex-wrap:wrap;margin-top:12px}
    .admin-work-actions label{display:flex;flex-direction:column;gap:5px;font-size:13px}
    .admin-work-action-btn{padding:8px 12px;border:1px solid #51408a;border-radius:8px;background:#f2effb;color:#51408a;font:inherit;cursor:pointer}
    .admin-work-action-btn.danger{border-color:#b42318;background:#fff1f0;color:#b42318}
    .admin-work-open-btn{display:inline-block;margin-top:12px;padding:9px 14px;border:1px solid #51408a;border-radius:9px;background:#f2effb;color:#51408a;font:inherit;font-weight:700;cursor:pointer}
    .admin-work-details[hidden]{display:none}
    .admin-work-details{margin-top:12px;border-top:1px solid #e7e7e7;padding-top:10px}
    .admin-work-details dl{display:grid;grid-template-columns:minmax(105px,auto) 1fr;gap:7px 12px;margin:12px 0 0;line-height:1.7}
    .admin-work-details dt{font-weight:700;color:#555}
    .admin-work-details dd{margin:0;white-space:pre-wrap;overflow-wrap:anywhere}
`;
  document.head.appendChild(authStyle);

  document.body.insertAdjacentHTML(
    'beforeend',
    `
      <div id="authModal" class="manjaz-auth-modal" hidden>
        <div class="manjaz-auth-card">
          <button
            id="authClose"
            class="manjaz-auth-close"
            type="button"
          >×</button>

          <h2 id="authTitle">تسجيل دخول الإدارة</h2>

          <p id="authDescription">
            تسجيل الدخول مخصص للإدارة لإدارة المنجزات.
          </p>

          <form id="authForm">

            <label id="authNameWrap" hidden>
              الاسم
              <input
                id="authName"
                type="text"
                autocomplete="name"
              >
            </label>

            <label>
              البريد الإلكتروني
              <input
                id="authEmail"
                type="email"
                autocomplete="email"
                required
              >
            </label>

            <label>
              كلمة المرور
              <input
                id="authPassword"
                type="password"
                autocomplete="current-password"
                minlength="6"
                required
              >
            </label>

            <button
              id="authSubmit"
              class="manjaz-auth-submit"
              type="submit"
            >
              تسجيل الدخول
            </button>

          </form>

          <div
            id="authMessage"
            class="manjaz-auth-message"
          ></div>


        </div>
      </div>
    `
  );

  let authMode = 'login';

  function openAuthModal(mode = 'login') {
    authMode = 'login';

    const modal = $('#authModal');
    const title = $('#authTitle');
    const description = $('#authDescription');
    const submit = $('#authSubmit');
    const message = $('#authMessage');

    message.textContent = '';
    message.className = 'manjaz-auth-message';

    if (authMode === 'signup') {
      title.textContent = 'إنشاء حساب';
      description.textContent =
        'أنشئي حسابك كعضوة لإضافة منجزاتك إلى الموقع.';
      submit.textContent = 'إنشاء الحساب';
    } else {
      title.textContent = 'تسجيل دخول الإدارة';
      description.textContent =
        'تسجيل الدخول مخصص للإدارة لإدارة المنجزات.';
      submit.textContent = 'تسجيل الدخول';
    }

    modal.hidden = false;
    setTimeout(() => $('#authEmail')?.focus(), 50);
  }

  function closeAuthModal() {
    $('#authModal').hidden = true;
  }

  $('#authClose').addEventListener('click', closeAuthModal);

  $('#authModal').addEventListener('click', e => {
    if (e.target.id === 'authModal') {
      closeAuthModal();
    }
  });


  /* =========================
     زر الحساب في الهيدر
  ========================= */

  const headerActions =
    document.querySelector('.head-actions');

  const authBox = document.createElement('div');

  authBox.id = 'manjazAuthBox';
  authBox.className = 'manjaz-auth-box';

  if (headerActions) {
    headerActions.prepend(authBox);
  }

  function renderAuthUI() {
    if (!authBox) return;

    if (!state.user) {
      authBox.innerHTML = `
        <button
          class="manjaz-auth-btn manjaz-login-btn"
          id="openLoginButton"
          type="button"
        >
          تسجيل الدخول
        </button>
      `;

      $('#openLoginButton')?.addEventListener(
        'click',
        () => openAuthModal('login')
      );

      return;
    }

    const email = escapeHTML(
      state.user.email || ''
    );

    const roleText =
      state.role === 'admin'
        ? 'مديرة'
        : 'عضوة';

    authBox.innerHTML = `
      <span class="manjaz-user-name">
        ${email} · ${roleText}
      </span>

      <button
        class="manjaz-auth-btn manjaz-logout-btn"
        id="logoutButton"
        type="button"
      >
        تسجيل الخروج
      </button>
    `;

    $('#logoutButton')?.addEventListener(
      'click',
      async () => {
        await supabase.auth.signOut();
      }
    );
  }

  /* =========================
     صلاحيات الأعضاء والمديرات
  ========================= */

  function applyAccessControl() {
    const isAdmin = state.role === 'admin';

    const adminNav =
      document.querySelector('nav a[href="#admin"]');

    const settingsNav =
      document.querySelector('nav a[href="#settings"]');

    if (adminNav) {
      adminNav.style.display =
        isAdmin ? '' : 'none';
    }

    if (settingsNav) {
      settingsNav.style.display =
        isAdmin ? '' : 'none';
    }

    const currentPage =
      location.hash.slice(1) || 'home';

    if (
      (currentPage === 'admin' ||
        currentPage === 'settings') &&
      !isAdmin
    ) {
      goToPage('home');
    }

    renderAdminPanel();
  }

  /* =========================
     معرفة المستخدم الحالي
  ========================= */

  async function loadCurrentUser() {
    const {
      data: { session }
    } = await supabase.auth.getSession();

    state.user = session?.user || null;
    state.role = 'guest';
    state.profile = null;

    if (state.user) {
      const {
        data: profile,
        error
      } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', state.user.id)
        .maybeSingle();

      if (!error && profile) {
        state.profile = profile;
        state.role = profile.role || 'member';
      } else {
        state.role = 'member';
      }
    }

    renderAuthUI();
    applyAccessControl();
  }

  /* =========================
     تسجيل الدخول / التسجيل
  ========================= */

  $('#authForm').addEventListener(
    'submit',
    async e => {
      e.preventDefault();

      const email =
        $('#authEmail').value.trim();

      const password =
        $('#authPassword').value;

      const message =
        $('#authMessage');

      const submit =
        $('#authSubmit');

      message.className =
        'manjaz-auth-message';

      message.textContent =
        'جارٍ التنفيذ...';

      submit.disabled = true;

      try {
        if (authMode === 'signup') {
          const name =
            $('#authName').value.trim();

          if (!name) {
            throw new Error(
              'اكتبي الاسم أولًا.'
            );
          }

          const {
            data,
            error
          } = await supabase.auth.signUp({
            email,
            password,
            options: {
              data: {
                full_name: name
              }
            }
          });

          if (error) {
            throw error;
          }

          if (data.session) {
            message.className =
              'manjaz-auth-message manjaz-auth-success';

            message.textContent =
              'تم إنشاء الحساب وتسجيل الدخول.';

            await loadCurrentUser();

            setTimeout(() => {
              closeAuthModal();
            }, 800);
          } else {
            message.className =
              'manjaz-auth-message manjaz-auth-success';

            message.textContent =
              'تم إنشاء الحساب. تحققي من بريدك الإلكتروني لتفعيل الحساب، ثم سجلي الدخول.';
          }
        } else {
          const {
            error
          } = await supabase.auth.signInWithPassword({
            email,
            password
          });

          if (error) {
            throw error;
          }

          message.className =
            'manjaz-auth-message manjaz-auth-success';

          message.textContent =
            'تم تسجيل الدخول.';

          await loadCurrentUser();

          setTimeout(() => {
            closeAuthModal();

            if (
              location.hash === '#add'
            ) {
              showPage('add');
            }
          }, 500);
        }
      } catch (error) {
        console.error(error);

        message.className =
          'manjaz-auth-message manjaz-auth-error';

        message.textContent =
          error.message ||
          'حدث خطأ غير متوقع.';
      } finally {
        submit.disabled = false;
      }
    }
  );

  supabase.auth.onAuthStateChange(
    async () => {
      await loadCurrentUser();
      await loadWorks();
    }
  );

  /* =========================
     المنجزات من Supabase
  ========================= */

  async function loadWorks() {
    let result =
      await supabase
        .from('achievements')
        .select('*')
        .order('created_at', {
          ascending: false
        });

    /*
      إذا لم يكن created_at موجودًا،
      نحاول القراءة بدون الترتيب.
    */

    if (result.error) {
      result =
        await supabase
          .from('achievements')
          .select('*');
    }

    if (result.error) {
      console.error(
        'Supabase achievements error:',
        result.error
      );

      state.works = [];

      const container = $('#allWorks');

      if (container) {
        container.innerHTML = `
          <div class="empty">
            تعذر تحميل المنجزات حاليًا.
          </div>
        `;
      }

      return;
    }

    state.works = result.data || [];

    // اجلب صور المرفقات حتى لو لم يُملأ عمود image_url في سجل المنجز.
    const workIds = state.works.map(work => work.id).filter(id => id != null);
    if (workIds.length) {
      const { data: attachmentRows, error: attachmentError } = await supabase
        .from('achievement_attachments')
        .select('achievement_id,file_path,mime_type,is_cover,created_at')
        .in('achievement_id', workIds)
        .order('created_at', { ascending: true });

      const coverByWork = new Map();
      const pdfByWork = new Map();

      if (attachmentError) {
        console.warn('تعذر تحميل بيانات مرفقات أغلفة المنجزات:', attachmentError);
      } else {
        const orderedAttachments = [...(attachmentRows || [])].sort((a, b) => Number(Boolean(b.is_cover)) - Number(Boolean(a.is_cover)));
        for (const file of orderedAttachments) {
          if (!file.file_path) continue;
          if (file.mime_type === 'application/pdf' && !pdfByWork.has(String(file.achievement_id))) {
            const { data: pdfData } = await supabase.storage.from('achievement-files').getPublicUrl(file.file_path);
            let pdfUrl = pdfData?.publicUrl || '';
            if (!pdfUrl) {
              const { data: signedPdf, error: signedPdfError } = await supabase.storage.from('achievement-files').createSignedUrl(file.file_path, 3600);
              if (!signedPdfError) pdfUrl = signedPdf?.signedUrl || '';
            }
            if (pdfUrl) pdfByWork.set(String(file.achievement_id), pdfUrl);
            continue;
          }
          if (!file.mime_type || !file.mime_type.startsWith('image/')) continue;
          if (coverByWork.has(String(file.achievement_id))) continue;
          const { data: publicData } = supabase.storage.from('achievement-files').getPublicUrl(file.file_path);
          let coverUrl = publicData?.publicUrl || '';
          if (!coverUrl) {
            const { data: signedData, error: signedError } = await supabase.storage.from('achievement-files').createSignedUrl(file.file_path, 3600);
            if (!signedError) coverUrl = signedData?.signedUrl || '';
          }
          if (coverUrl) coverByWork.set(String(file.achievement_id), coverUrl);
        }
      }

      state.works = state.works.map(work => ({
        ...work,
        cover_image_url: work.image_url || coverByWork.get(String(work.id)) || '',
        pdf_url: pdfByWork.get(String(work.id)) || ''
      }));
    }

    renderWorks();
    await loadAchievementEditRequests();
    renderAdminPanel();
  }


  async function loadAchievementEditRequests() {
    if (state.role !== 'admin') { state.editRequests = []; return; }
    const { data, error } = await supabase.from('achievement_edit_requests')
      .select('id,achievement_id,requested_by,proposed_data,status,created_at')
      .eq('status', 'pending').order('created_at', { ascending: false });
    if (error) { console.error('تعذر تحميل طلبات تعديل المنجزات:', error); state.editRequests = []; return; }
    state.editRequests = data || [];
  }

  function renderSectionCards() {
    document.querySelectorAll('[data-section-cards]').forEach(container => {
      const category = container.dataset.sectionCards;
      const sectionId = container.dataset.sectionId || '';
      const items = state.works.filter(work =>
        work.department === sectionId || (!work.department && categoryToSection(work.category) === sectionId)
      );
      if (!items.length) {
        container.innerHTML = '<div class="empty">لا توجد منجزات في هذا القسم حتى الآن.</div>';
        return;
      }
      container.innerHTML = items.map(work => {
        const canManage = state.role === 'admin';
      if (sectionId === 'distance-learning') {
          const day = String(work.description || work.goal || '').replace(/^اليوم:\\s*/, '').trim();
          return `<article class="card section-achievement-card distance-learning-card" data-section-work-id="${escapeHTML(work.id)}" role="group" tabindex="0">
            <div class="section-card-placeholder distance-learning-cover" style="background:linear-gradient(125deg,#0F1240 0%,#174B69 38%,#0097B2 72%,#6F45B8 100%) !important;color:#fff">
              <span>منجز</span>
            </div>
            <div class="card-labels"><span class="tag">التعليم عن بُعد</span><span class="status-badge ${statusClass(work.status)}">${escapeHTML(statusLabel(work.status))}</span></div>
            <div class="distance-learning-meta"><small>التاريخ: ${escapeHTML(work.achievement_date || '—')}</small>${day ? '<small>اليوم: ' + escapeHTML(day) + '</small>' : ''}</div>
            ${work.pdf_url ? '<div class="section-card-actions"><a class="outline" href="' + escapeHTML(work.pdf_url) + '" target="_blank" rel="noopener">فتح ملف PDF</a></div>' : '<small>ملف PDF قيد التجهيز</small>'}
            ${canManage ? `<div class="section-card-actions"><button type="button" data-section-open="${escapeHTML(work.id)}">التفاصيل</button></div>` : ''}
          </article>`;
        }
        return `<article class="card section-achievement-card" data-section-work-id="${escapeHTML(work.id)}" role="button" tabindex="0">
          ${(work.cover_image_url || work.image_url) ? `<div class="card-image-wrap"><img class="card-image" src="${escapeHTML(work.cover_image_url || work.image_url)}" alt="${escapeHTML(work.title || 'صورة المنجز')}" loading="lazy" onerror="this.closest('.card-image-wrap')?.remove()"></div>` : '<div class="section-card-placeholder">منجز</div>'}
          <div class="card-labels"><span class="tag">${escapeHTML(work.category || category)}</span><span class="status-badge ${statusClass(work.status)}">${escapeHTML(statusLabel(work.status))}</span></div>
          <h3>${escapeHTML(work.title || 'بدون عنوان')}</h3>
          <small>التاريخ: ${escapeHTML(work.achievement_date || '—')}</small>
          ${sectionId === 'action-research' && work.pdf_url ? '<div class="section-card-actions"><a class="outline" href="' + escapeHTML(work.pdf_url) + '" target="_blank" rel="noopener">فتح ملف PDF</a></div>' : ''}
          ${canManage ? `<div class="section-card-actions"><button type="button" data-section-open="${escapeHTML(work.id)}">التفاصيل</button></div>` : ''}
        </article>`;
      }).join('');
    });
  }

  function renderWorks() {
    renderSectionCards();
    const container = $('#allWorks');

    if (!container) return;

    const searchInput = $('#search');
    const filterInput = $('#filter');

    const q =
      (searchInput?.value || '')
        .trim()
        .toLowerCase();

    const filter =
      filterInput?.value || 'all';

    const filtered =
      state.works.filter(work => {
        const searchable =
          `${work.title || ''}
           ${work.submitter_name || work.owner || ''}
           ${work.description || ''}`
            .toLowerCase();

        const matchesSearch =
          !q || searchable.includes(q);

        const matchesFilter =
          filter === 'all' ||
          (filter === 'منجز' ? (work.department === 'works' || (!work.department && categoryToSection(work.category) === 'works')) : work.category === filter);

        return (
          matchesSearch &&
          matchesFilter
        );
      });

    if (!filtered.length) {
      container.innerHTML = `
        <div class="empty">
          لا توجد منجزات مطابقة حاليًا.
        </div>
      `;
    } else {
      container.innerHTML =
        filtered.map(work => `
          <article
  class="card"
  data-work-id="${escapeHTML(work.id)}"
  role="button"
  tabindex="0"
>
            ${(work.cover_image_url || work.image_url) ? `
              <div class="card-image-wrap">
                <img class="card-image" src="${escapeHTML(work.cover_image_url || work.image_url)}" alt="${escapeHTML(work.title || 'صورة المنجز')}" loading="lazy" onerror="this.closest('.card-image-wrap')?.remove()">
              </div>
            ` : ''}
            <div class="card-labels">
            <span class="tag">
              ${escapeHTML(
                work.category || 'منجز'
              )}
            </span>
            <span class="status-badge ${statusClass(work.status)}">${escapeHTML(statusLabel(work.status))}</span>
            </div>

            <h3>
              ${escapeHTML(
                work.title || 'بدون عنوان'
              )}
            </h3>

            <p>
              ${escapeHTML(
                work.description ||
                'بدون وصف.'
              )}
            </p>

            <small>
              ${escapeHTML(
            work.achievement_date || ''
              )}
              ${
                work.submitter_name
                  ? ' · ' +
                    escapeHTML(work.submitter_name)
                  : ''
              }
            </small>

            ${
              state.user?.id && String(work.created_by || '') === String(state.user.id) && work.status === 'needs_edit'
                ? `<button class="primary" type="button" data-edit-achievement="${escapeHTML(work.id)}">تعديل المنجز وإعادة إرساله</button>`
                : ''
            }

            ${
              state.role === 'admin'
                ? `
                  <br>
                  <button
                    class="admin-delete-btn"
                    data-delete-id="${escapeHTML(
                      work.id
                    )}"
                    type="button"
                  >
                    حذف المنجز
                  </button>
                `
                : ''
            }

          </article>
        `).join('');
    }

    const totalCount =
      $('#totalCount');

    if (totalCount) {
      totalCount.textContent = state.works.length;
    }

    const publishedCount = $('#publishedCount');
    const pendingCount = $('#pendingCount');
    const approvedTotal = state.works.filter(work =>
      ['published', 'approved'].includes(work.status)
    ).length;
    const pendingTotal = state.works.filter(work =>
      ['pending', 'under_review'].includes(work.status)
    ).length;

    if (publishedCount) publishedCount.textContent = approvedTotal;
    if (pendingCount) pendingCount.textContent = pendingTotal;
  }

  $('#search')?.addEventListener(
    'input',
    renderWorks
  );

  $('#filter')?.addEventListener(
    'change',
    renderWorks
  );

  /* =========================
     إضافة منجز
  ========================= */

  // لا نعدل سجل المنجز الأصلي مباشرة؛ التعديل يُحفظ كطلب منفصل وينتظر قرار الإدارة.
  let editingAchievementId = null;
  let editingAchievementCoverUrl = '';

  function setAchievementFormMode(work = null) {
    editingAchievementId = work ? String(work.id) : null;
    editingAchievementCoverUrl = work ? (work.cover_image_url || work.image_url || '') : '';
    const heading = document.querySelector('#add h2');
    const submit = $('#achievementForm button[type="submit"]');
    const coverInput = $('#coverImage');
    if (heading) heading.textContent = work ? 'اقتراح تعديل المنجز' : 'إضافة منجز جديد';
    if (submit) submit.textContent = work ? 'إرسال التعديل للمراجعة' : 'حفظ المنجز';
    if (coverInput) { coverInput.required = !work; coverInput.disabled = Boolean(work); }
    const coverHeading = coverInput?.closest('.media-upload-section')?.querySelector('h3');
    if (coverHeading) coverHeading.textContent = work ? 'صورة الغلاف الحالية (لن تتغير)' : 'صورة غلاف المنجز *';
  }

  async function beginAchievementEdit(workId) {
    const work = state.works.find(item => String(item.id) === String(workId));
    if (!work || !state.user?.id || String(work.created_by || '') !== String(state.user.id)) {
      alert('يمكنك اقتراح تعديل منجزك أنتِ فقط بعد تسجيل الدخول.');
      return;
    }
    const { data: existingRequests, error: requestCheckError } = await supabase.from('achievement_edit_requests')
      .select('id,status').eq('achievement_id', workId).eq('requested_by', state.user.id).eq('status', 'pending').limit(1);
    if (requestCheckError) { console.error(requestCheckError); alert('تعذر التحقق من طلبات التعديل الحالية. حاولي مرة أخرى.'); return; }
    if (existingRequests?.length) { alert('يوجد طلب تعديل لهذا المنجز بانتظار الإدارة بالفعل.'); return; }
    editingAchievementId = String(work.id);
    editingAchievementCoverUrl = work.cover_image_url || work.image_url || '';
    const form = $('#achievementForm');
    if (!form) return;
    form.reset();
    setDistanceLearningMode(false);
    const media = $('#mediaInputs');
    if (media) media.innerHTML = '<div class="media-input-row"><input class="achievement-media-input" type="file" accept="application/pdf" multiple aria-label="مرفقات PDF جديدة اختيارية"><button class="secondary remove-media-button" type="button">حذف هذه المجموعة</button></div>';
    $('#title').value = work.title || '';
    $('#category').value = work.category || '';
    $('#date').value = work.achievement_date || '';
    $('#owner').value = work.submitter_name || '';
    $('#description').value = work.description || '';
    $('#goal').value = work.goal || '';
    $('#achievementImpact').value = work.impact || '';
    $('#audience').value = work.audience || '';
    $('#entity').value = work.entity || '';
    $('#achievementSection').value = work.department || 'works';
    state.targetSection = work.department || 'works';
    setAchievementFormMode(work);
    goToPage('add');
    $('#title')?.focus();
  }

  window.addEventListener('message', event => {
    if (event.origin !== window.location.origin || event.data?.type !== 'MANJAZ_EDIT_WORK') return;
    if (event.data?.requestMode === 'proposal') { beginAchievementEdit(event.data.workId); return; }
    if (state.role !== 'admin') return;
    const work = state.works.find(item => String(item.id) === String(event.data.workId));
    if (!work) return;
    $('#achievementForm')?.reset();
    setDistanceLearningMode(false);
    $('#title').value = work.title || '';
    $('#category').value = work.category || '';
    $('#date').value = work.achievement_date || '';
    $('#owner').value = work.submitter_name || '';
    $('#description').value = work.description || '';
    $('#goal').value = work.goal || '';
    $('#achievementImpact').value = work.impact || '';
    $('#audience').value = work.audience || '';
    $('#entity').value = work.entity || '';
    $('#achievementSection').value = work.department || 'works';
    state.targetSection = work.department || 'works';
    setAchievementFormMode(null);
    goToPage('add');
    document.querySelector('#workDetailsModal .work-details-modal-close')?.click();
  });

  // نموذج خاص لقسم التعليم عن بعد: تاريخ + يوم محسوب تلقائيًا + ملف PDF فقط.
  const distanceLearningPanel = document.createElement('section');
  distanceLearningPanel.id = 'distanceLearningFields';
  distanceLearningPanel.className = 'media-upload-section';
  distanceLearningPanel.hidden = true;
  distanceLearningPanel.innerHTML = '<h3>بيانات التعليم عن بعد</h3><div class="grid"><label>التاريخ *<input id="distanceLearningDate" type="date" required></label><label>اليوم<input id="distanceLearningDay" type="text" readonly placeholder="يُحدد تلقائيًا من التاريخ"></label></div><label>ملف PDF *<input id="distanceLearningPdf" type="file" accept="application/pdf,.pdf" required></label><small>ارفعي ملف PDF واحدًا لكل يوم، بحد أقصى 10 ميجابايت.</small>';
  const achievementFormElement = $('#achievementForm');
  const standardFormElements = achievementFormElement ? [...achievementFormElement.children].filter(el => el.id !== 'distanceLearningFields' && el.type !== 'submit' && !el.matches('button[type="submit"]')) : [];
  const standardRequired = new Map();
  function setDistanceLearningMode(enabled) {
    if (!achievementFormElement) return;
    standardFormElements.forEach(el => {
      el.hidden = enabled;
      el.style.display = enabled ? 'none' : '';
      el.setAttribute('aria-hidden', enabled ? 'true' : 'false');
    });
    distanceLearningPanel.hidden = !enabled;
    distanceLearningPanel.style.display = enabled ? 'block' : 'none';
    ['title','category','description','coverImage'].forEach(id => {
      const field = document.getElementById(id);
      if (!field) return;
      if (!standardRequired.has(id)) standardRequired.set(id, field.required);
      field.required = enabled ? false : standardRequired.get(id);
    });
    if (enabled) {
      const dateInput = $('#distanceLearningDate');
      const dayInput = $('#distanceLearningDay');
      if (dateInput && dayInput && dateInput.value) {
        dayInput.value = new Intl.DateTimeFormat('ar-SA',{weekday:'long'}).format(new Date(dateInput.value+'T12:00:00'));
      }
    }
  }
  if (achievementFormElement) {
    const submitButton = achievementFormElement.querySelector('button[type="submit"]');
    achievementFormElement.insertBefore(distanceLearningPanel, submitButton || null);
    $('#distanceLearningDate')?.addEventListener('change', event => {
      const day = $('#distanceLearningDay');
      day.value = event.target.value ? new Intl.DateTimeFormat('ar-SA',{weekday:'long'}).format(new Date(event.target.value+'T12:00:00')) : '';
    });
  }

  const actionResearchPanel = document.createElement('section');
  actionResearchPanel.id = 'actionResearchFields'; actionResearchPanel.className = 'media-upload-section'; actionResearchPanel.hidden = true;
  actionResearchPanel.innerHTML = '<h3>بيانات البحث الإجرائي</h3><label>عنوان البحث *<input id="actionResearchTitle" type="text" maxlength="250" placeholder="أدخلي عنوان البحث"></label><label>ملف PDF *<input id="actionResearchPdf" type="file" accept="application/pdf,.pdf"></label><small>ملف PDF واحد، والتاريخ يُسجل تلقائيًا بتاريخ الحفظ.</small>';
  const researchForm = $('#achievementForm');
  // يعتمد هذا النموذج على تحقق يدوي داخل معالج الإرسال لكل وضع، حتى لا تمنع الحقول المخفية إرسال النموذج.
  if (researchForm) researchForm.noValidate = true;
  const researchStandardElements = researchForm ? [...researchForm.children].filter(el => el.id !== 'distanceLearningFields' && el.id !== 'actionResearchFields' && el.type !== 'submit' && !el.matches('button[type="submit"]')) : [];
  const researchRequiredStates = new Map();
  const researchPanelRequiredStates = new Map();
  function setActionResearchMode(enabled) {
    if (!researchForm) return;
    researchForm.classList.toggle('action-research-mode', Boolean(enabled));
    researchStandardElements.forEach(el => {
      el.hidden = enabled;
      el.style.display = enabled ? 'none' : '';
      el.setAttribute('aria-hidden', enabled ? 'true' : 'false');
      el.querySelectorAll?.('input, select, textarea').forEach(field => {
        if (!researchRequiredStates.has(field)) researchRequiredStates.set(field, field.required);
        field.required = enabled ? false : researchRequiredStates.get(field);
      });
    });
    actionResearchPanel.querySelectorAll('input, select, textarea').forEach(field => {
      if (!researchPanelRequiredStates.has(field)) researchPanelRequiredStates.set(field, field.required);
      field.required = enabled ? true : false;
    });
    actionResearchPanel.hidden = !enabled;
    actionResearchPanel.style.display = enabled ? 'block' : 'none';
  }
  if (researchForm) researchForm.insertBefore(actionResearchPanel, researchForm.querySelector('button[type="submit"]') || null);
  const actionResearchModeStyle = document.createElement('style');
  actionResearchModeStyle.textContent = `
    #achievementForm.action-research-mode > :not(#achievementSection):not(#actionResearchFields):not(button[type="submit"]) {
      display: none !important;
    }
    #achievementForm.action-research-mode > #actionResearchFields {
      display: block !important;
    }
  `;
  document.head.appendChild(actionResearchModeStyle);


  const mediaInputs = $('#mediaInputs');
  $('#addMediaButton')?.addEventListener('click', () => {
    if (!mediaInputs) return;
    const row = document.createElement('div');
    row.className = 'media-input-row';
    row.innerHTML = '<input class="achievement-media-input" type="file" accept="application/pdf" multiple aria-label="مرفقات PDF إضافية"><button class="secondary remove-media-button" type="button">حذف هذه المجموعة</button>';
    mediaInputs.appendChild(row);
  });
  mediaInputs?.addEventListener('click', event => {
    const removeButton = event.target.closest('.remove-media-button');
    if (removeButton) removeButton.closest('.media-input-row')?.remove();
  });

  if ($('#achievementForm')) {
    $('#achievementForm').addEventListener('submit', async event => {
      event.preventDefault();
      const title = $('#title')?.value.trim();
      const category = $('#category')?.value;
      const date = $('#date')?.value || null;
      const owner = $('#owner')?.value.trim() || state.profile?.full_name || state.user?.email || '';
      const description = $('#description')?.value.trim();
      const goal = $('#goal')?.value.trim() || '';
      const impact = $('#achievementImpact')?.value.trim() || '';
      const audience = $('#audience')?.value.trim() || '';
      const entity = $('#entity')?.value.trim() || '';
      const sectionId = state.targetSection || $('#achievementSection')?.value || 'works';
      const coverFile = $('#coverImage')?.files?.[0] || null;
      const files = Array.from(document.querySelectorAll('.achievement-media-input')).flatMap(input => Array.from(input.files || []));
      const isEditProposal = Boolean(editingAchievementId);
      if (sectionId === 'action-research') {
        const researchTitle = $('#actionResearchTitle')?.value.trim() || '';
        const researchPdf = $('#actionResearchPdf')?.files?.[0] || null;
        if (!researchTitle || !researchPdf) { alert('أدخلي عنوان البحث وأرفقي ملف PDF.'); return; }
        if (researchPdf.type !== 'application/pdf' && !researchPdf.name.toLowerCase().endsWith('.pdf')) { alert('يُسمح بملفات PDF فقط.'); return; }
        if (researchPdf.size > 10 * 1024 * 1024) { alert('حجم ملف PDF يتجاوز 10 ميجابايت.'); return; }
        if (editingAchievementId) { alert('تعديل البحوث الإجرائية غير متاح من نموذج الاقتراح الحالي.'); return; }
        const saveButton = $('#achievementForm')?.querySelector('button[type="submit"]');
        if (saveButton) { saveButton.disabled = true; saveButton.textContent = 'جارٍ حفظ البحث...'; }
        try {
          const { data: record, error: recordError } = await supabase.from('achievements').insert({
            title: researchTitle, category: 'بحوث إجرائية', department: 'action-research',
            created_by: state.user?.id ?? null, status: 'pending'
          }).select().single();
          if (recordError) throw recordError;
          const safeName = researchPdf.name.replace(/[^a-zA-Z0-9._-]/g, '_');
          const filePath = 'public/' + record.id + '/' + crypto.randomUUID() + '-' + safeName;
          const { error: uploadError } = await supabase.storage.from('achievement-files').upload(filePath, researchPdf, { contentType: 'application/pdf', upsert: false });
          if (uploadError) throw uploadError;
          const { error: metadataError } = await supabase.from('achievement_attachments').insert({
            achievement_id: record.id, file_name: researchPdf.name, file_path: filePath,
            mime_type: 'application/pdf', uploaded_by: state.user?.id ?? null, is_cover: false
          });
          if (metadataError) throw metadataError;
          $('#achievementForm').reset();
          setActionResearchMode(false);
          await loadWorks();
          goToPage('action-research');
          alert('تم حفظ البحث الإجرائي بالعنوان وملف PDF. البحث الآن قيد المراجعة.');
        } catch (error) {
          console.error(error);
          alert(error.message || 'تعذر حفظ البحث الإجرائي.');
        } finally {
          if (saveButton) { saveButton.disabled = false; saveButton.textContent = 'حفظ المنجز'; }
        }
        return;
      }
      if (sectionId === 'distance-learning') {
        const dlDate = $('#distanceLearningDate')?.value || '';
        const dlFile = $('#distanceLearningPdf')?.files?.[0] || null;
        const dlDay = dlDate ? new Intl.DateTimeFormat('ar-SA',{weekday:'long'}).format(new Date(dlDate+'T12:00:00')) : '';
        if (!dlDate || !dlFile) { alert('حددي التاريخ وأرفقي ملف PDF.'); return; }
        if (dlFile.type !== 'application/pdf' && !dlFile.name.toLowerCase().endsWith('.pdf')) { alert('يُسمح بملفات PDF فقط.'); return; }
        if (dlFile.size > 10 * 1024 * 1024) { alert('حجم ملف PDF يتجاوز 10 ميجابايت.'); return; }
        if (editingAchievementId) { alert('تعديل سجلات التعليم عن بعد غير متاح من نموذج الاقتراح الحالي.'); return; }
        const saveButton = $('#achievementForm')?.querySelector('button[type="submit"]');
        if (saveButton) { saveButton.disabled = true; saveButton.textContent = 'جارٍ حفظ ملف التعليم عن بعد...'; }
        try {
          const fileTitle = 'ملف التعليم عن بعد';
          const { data: record, error: recordError } = await supabase.from('achievements').insert({
            title: fileTitle, category: 'التعليم عن بعد', achievement_date: dlDate,
            submitter_name: owner, description: 'اليوم: ' + dlDay, goal: 'اليوم: ' + dlDay,
            department: 'distance-learning', created_by: state.user?.id ?? null, status: 'pending'
          }).select().single();
          if (recordError) throw recordError;
          const safeName = dlFile.name.replace(/[^a-zA-Z0-9._-]/g,'_');
          const filePath = 'public/' + record.id + '/' + crypto.randomUUID() + '-' + safeName;
          const { error: uploadError } = await supabase.storage.from('achievement-files').upload(filePath,dlFile,{contentType:'application/pdf',upsert:false});
          if (uploadError) throw uploadError;
          const { error: metadataError } = await supabase.from('achievement_attachments').insert({
            achievement_id: record.id, file_name: dlFile.name, file_path: filePath,
            mime_type: 'application/pdf', uploaded_by: state.user?.id ?? null, is_cover: false
          });
          if (metadataError) throw metadataError;
          $('#achievementForm').reset();
          $('#distanceLearningDay').value = '';
          setDistanceLearningMode(false);
          await loadWorks();
          goToPage('distance-learning');
          alert('تم حفظ ملف التعليم عن بعد بنجاح، وهو الآن قيد المراجعة.');
        } catch (error) {
          console.error(error);
          alert(error.message || 'تعذر حفظ ملف التعليم عن بعد.');
        } finally {
          if (saveButton) { saveButton.disabled = false; saveButton.textContent = 'حفظ المنجز'; }
        }
        return;
      }
      if (!title || !category || !description) { alert('أكملي عنوان المنجز والمجال والوصف قبل الحفظ.'); return; }
      if (!isEditProposal && !coverFile) { alert('صورة غلاف المنجز إلزامية. اختاري صورة قبل الحفظ.'); $('#coverImage')?.focus(); return; }
      if (isEditProposal && (!state.user?.id || state.role === 'guest')) { alert('سجلي الدخول أولًا لإرسال طلب تعديل.'); return; }
      const imageTypes = ['image/jpeg', 'image/png', 'image/webp'];
      const mediaTypes = ['application/pdf'];
      if (coverFile && !imageTypes.includes(coverFile.type)) { alert('صورة الغلاف يجب أن تكون بصيغة JPG أو PNG أو WEBP فقط.'); return; }
      if (coverFile && coverFile.size > 10 * 1024 * 1024) { alert('حجم صورة الغلاف أكبر من 10 MB.'); return; }
      for (const file of files) {
        if (file.type !== 'application/pdf' || !file.name.toLowerCase().endsWith('.pdf')) { alert('المرفقات الإضافية تقبل ملفات PDF فقط: ' + file.name); return; }
        if (file.size > 10 * 1024 * 1024) { alert('حجم الملف أكبر من 10 MB: ' + file.name); return; }
      }
      const form = $('#achievementForm');
      const button = form.querySelector('button[type="submit"]');
      if (button) { button.disabled = true; button.textContent = isEditProposal ? 'جارٍ إرسال طلب التعديل...' : 'جارٍ حفظ المنجز...'; }
      try {
        if (isEditProposal) {
          const work = state.works.find(item => String(item.id) === String(editingAchievementId));
          if (!work || String(work.created_by || '') !== String(state.user.id)) throw new Error('لا يمكن تعديل هذا المنجز من هذا الحساب.');
          const proposedData = { title, category, achievement_date: date, submitter_name: owner, description, goal, impact, audience, entity, department: sectionId };
          const { error } = await supabase.from('achievement_edit_requests').insert({ achievement_id: editingAchievementId, requested_by: state.user.id, proposed_data: proposedData, status: 'pending' });
          if (error) throw error;
          form.reset();
          if (mediaInputs) mediaInputs.innerHTML = '<div class="media-input-row"><input class="achievement-media-input" type="file" accept="application/pdf" multiple aria-label="مرفقات PDF جديدة اختيارية"><button class="secondary remove-media-button" type="button">حذف هذه المجموعة</button></div>';
          setAchievementFormMode(null); editingAchievementId = null; editingAchievementCoverUrl = '';
          await loadWorks();
          alert('تم إرسال اقتراح التعديل إلى الإدارة. سيبقى المنجز الأصلي كما هو حتى قبول الطلب.');
          goToPage(sectionId);
          return;
        }
        const payload = { title, category, achievement_date: date, submitter_name: owner, description, goal, impact, audience, entity, department: sectionId, created_by: state.user?.id ?? null, status: 'pending' };
        const { data: achievement, error } = await supabase.from('achievements').insert(payload).select().single();
        if (error) throw error;
        const uploadAndRegister = async (originalFile, isCover, position, total) => {
          if (button) button.textContent = isCover ? 'جارٍ رفع صورة الغلاف...' : 'جارٍ رفع الوسائط (' + position + '/' + total + ')';
          const file = await optimizeAchievementImage(originalFile);
          const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, '_');
          const filePath = 'public/' + achievement.id + '/' + crypto.randomUUID() + '-' + safeName;
          const { error: uploadError } = await supabase.storage.from('achievement-files').upload(filePath, file, { contentType: file.type, upsert: false });
          if (uploadError) throw uploadError;
          const { error: metadataError } = await supabase.from('achievement_attachments').insert({ achievement_id: achievement.id, file_name: originalFile.name, file_path: filePath, mime_type: file.type, uploaded_by: state.user?.id ?? null, is_cover: isCover });
          if (metadataError) throw metadataError;
        };
        await uploadAndRegister(coverFile, true, 1, files.length);
        for (let i = 0; i < files.length; i++) await uploadAndRegister(files[i], false, i + 1, files.length);
        form.reset();
        if (mediaInputs) mediaInputs.innerHTML = '<div class="media-input-row"><input class="achievement-media-input" type="file" accept="application/pdf" multiple aria-label="مرفقات PDF إضافية"><button class="secondary remove-media-button" type="button">حذف هذه المجموعة</button></div>';
        $('#achievementSection').value = 'works'; state.targetSection = 'works'; setAchievementFormMode(null);
        await loadWorks(); goToPage(sectionId);
        alert('تم حفظ المنجز وصورة غلافه والوسائط الإضافية بنجاح، وهو الآن قيد المراجعة.');
      } catch (error) {
        console.error(error); alert(error.message || 'تعذر حفظ المنجز.');
      } finally {
        if (button) { button.disabled = false; button.textContent = editingAchievementId ? 'إرسال التعديل للمراجعة' : 'حفظ المنجز'; }
      }
    });
  }

  /* =========================
     حذف المنجز للمديرة
  ========================= */

  $('#allWorks')?.addEventListener(
    'click',
    async e => {
      const button =
        e.target.closest(
          '[data-delete-id]'
        );

      if (!button) return;

      if (state.role !== 'admin') {
        return;
      }

      const id =
        button.dataset.deleteId;

      const confirmed =
        confirm(
          'هل أنتِ متأكدة من حذف هذا المنجز؟'
        );

      if (!confirmed) return;

      button.disabled = true;
      button.textContent =
        'جارٍ الحذف...';

      const { error } =
        await supabase
          .from('achievements')
          .delete()
          .eq('id', id);

      if (error) {
        console.error(error);

        alert(
          error.message ||
          'تعذر حذف المنجز.'
        );

        button.disabled = false;
        button.textContent =
          'حذف المنجز';

        return;
      }

      await loadWorks();
    }
  );

  /* =========================
   فتح صفحة تفاصيل المنجز
========================= */

$('#allWorks')?.addEventListener(
  'click',
  e => {
    if (e.target.closest('[data-delete-id]')) {
      return;
    }

    const card = e.target.closest('[data-work-id]');

    if (!card) return;

    const workId = card.dataset.workId;

    if (!workId) return;

    let detailsModal = document.getElementById('workDetailsModal');

    if (!detailsModal) {
      detailsModal = document.createElement('div');
      detailsModal.id = 'workDetailsModal';
      detailsModal.className = 'work-details-modal';
      detailsModal.setAttribute('role', 'dialog');
      detailsModal.setAttribute('aria-modal', 'true');
      detailsModal.setAttribute('aria-label', 'تفاصيل المنجز');
      detailsModal.innerHTML = `
        <div class="work-details-modal-panel">
          <button class="work-details-modal-close" type="button" aria-label="إغلاق">×</button>
          <iframe class="work-details-modal-frame" title="تفاصيل المنجز"></iframe>
        </div>
      `;
      document.body.appendChild(detailsModal);

      const closeDetailsModal = () => {
        detailsModal.classList.remove('is-open');
        document.body.classList.remove('details-modal-open');
        detailsModal.querySelector('iframe').src = 'about:blank';
      };

      detailsModal.querySelector('.work-details-modal-close')
        .addEventListener('click', closeDetailsModal);

      detailsModal.addEventListener('click', event => {
        if (event.target === detailsModal) closeDetailsModal();
      });

      document.addEventListener('keydown', event => {
        if (event.key === 'Escape' && detailsModal.classList.contains('is-open')) {
          closeDetailsModal();
        }
      });
    }

    detailsModal.querySelector('iframe').src =
      `work.html?id=${encodeURIComponent(workId)}&admin=${state.role === "admin" ? 1 : 0}&v=20261014-2`;
    detailsModal.classList.add('is-open');
    document.body.classList.add('details-modal-open');
  }
);
  // تفعيل بطاقات الأقسام بنفس نافذة تفاصيل المنجزات في صفحة الاستعراض.
  document.addEventListener('click', event => {
    const card = event.target.closest('[data-section-work-id]');
    if (!card) return;
    if (event.target.closest('button, a')) {
      if (event.target.closest('[data-section-open]')) {
        event.preventDefault();
      } else {
        return;
      }
    }
    const workId = card.dataset.sectionWorkId;
    if (!workId) return;

    let modal = document.getElementById('workDetailsModal');
    if (!modal) {
      modal = document.createElement('div');
      modal.id = 'workDetailsModal';
      modal.className = 'work-details-modal';
      modal.setAttribute('role', 'dialog');
      modal.setAttribute('aria-modal', 'true');
      modal.setAttribute('aria-label', 'تفاصيل المنجز');
      modal.innerHTML = '<div class="work-details-modal-panel"><button class="work-details-modal-close" type="button" aria-label="إغلاق">×</button><iframe class="work-details-modal-frame" title="تفاصيل المنجز"></iframe></div>';
      document.body.appendChild(modal);
      const close = () => {
        modal.classList.remove('is-open');
        document.body.classList.remove('details-modal-open');
        modal.querySelector('iframe').src = 'about:blank';
      };
      modal.querySelector('.work-details-modal-close').addEventListener('click', close);
      modal.addEventListener('click', e => { if (e.target === modal) close(); });
      document.addEventListener('keydown', e => {
        if (e.key === 'Escape' && modal.classList.contains('is-open')) close();
      });
    }
    modal.querySelector('iframe').src = 'work.html?id=' + encodeURIComponent(workId) + '&v=20261014-1';
    modal.classList.add('is-open');
    document.body.classList.add('details-modal-open');
  });

  /* =========================
     لوحة الإدارة
  ========================= */

  async function reviewAchievementEditRequest(requestId, accept) {
    if (state.role !== 'admin' || !state.user?.id) { alert('هذه العملية متاحة للإدارة فقط.'); return; }
    const request = state.editRequests.find(item => String(item.id) === String(requestId));
    if (!request || request.status !== 'pending') { alert('هذا الطلب لم يعد بانتظار المراجعة.'); await loadWorks(); return; }
    const work = state.works.find(item => String(item.id) === String(request.achievement_id));
    if (!work) { alert('تعذر العثور على المنجز المرتبط بالطلب.'); return; }

    // الرفض يسجل القرار فقط، ولا يلمس بيانات المنجز الأصلية.
    if (!accept) {
      const { data: changed, error } = await supabase.from('achievement_edit_requests')
        .update({ status: 'rejected', reviewed_by: state.user.id, reviewed_at: new Date().toISOString() })
        .eq('id', requestId).eq('status', 'pending').select('id').maybeSingle();
      if (error || !changed) {
        console.error(error);
        alert('تعذر تسجيل رفض الطلب. ربما تمت مراجعته مسبقًا.');
        await loadWorks();
        return;
      }
      await loadWorks();
      alert('تم رفض التعديل، وبقي المنجز الأصلي كما هو.');
      return;
    }

    // طبّق البيانات أولًا؛ لا نسجّل قبول الطلب إلا بعد نجاح تحديث المنجز.
    const proposed = request.proposed_data || {};
    const keys = ['title','category','achievement_date','submitter_name','description','goal','impact','audience','entity','department'];
    const changes = {};
    for (const key of keys) if (Object.prototype.hasOwnProperty.call(proposed, key)) changes[key] = proposed[key];
    changes.updated_at = new Date().toISOString();
    changes.status = ['published','approved'].includes(work.status) ? 'published' : (work.status || 'pending');
    const { data: updatedWork, error: updateError } = await supabase.from('achievements')
      .update(changes).eq('id', work.id).select('id').maybeSingle();
    if (updateError || !updatedWork) {
      console.error(updateError);
      alert('تعذر تطبيق التعديل على المنجز. بقي الطلب بانتظار المراجعة والمنجز دون تغيير.');
      await loadWorks();
      return;
    }

    const { data: changed, error: requestError } = await supabase.from('achievement_edit_requests')
      .update({ status: 'accepted', reviewed_by: state.user.id, reviewed_at: new Date().toISOString() })
      .eq('id', requestId).eq('status', 'pending').select('id').maybeSingle();
    if (requestError || !changed) {
      console.error(requestError);
      alert('طُبّقت البيانات المقترحة، لكن تعذر تحديث حالة الطلب. راجعي الطلب يدويًا قبل اتخاذ أي قرار إضافي.');
      await loadWorks();
      return;
    }

    await loadWorks();
    alert('تم قبول التعديل وتحديث بيانات المنجز الأصلي.');
  }

  function adminStatusGroup(status) {
    if (['published', 'approved'].includes(status)) return 'published';
    if (['pending', 'under_review', null, undefined, ''].includes(status)) return 'pending';
    if (status === 'needs_edit') return 'needs_edit';
    if (status === 'rejected') return 'rejected';
    return 'other';
  }

  function renderAdminPanel() {
    const adminPage = $('#admin');
    if (!adminPage || state.role !== 'admin') return;
    let manager = $('#adminManager');
    if (!manager) { manager = document.createElement('div'); manager.id = 'adminManager'; manager.className = 'admin-manager'; adminPage.appendChild(manager); }

    const requestCards = state.editRequests.length ? state.editRequests.map(request => {
      const work = state.works.find(item => String(item.id) === String(request.achievement_id));
      if (!work) return '';
      const proposed = request.proposed_data || {};
      const fields = [['العنوان','title'],['المجال','category'],['التاريخ','achievement_date'],['المنفذ','submitter_name'],['الوصف','description'],['الهدف','goal'],['الأثر','impact'],['الفئة المستهدفة','audience'],['الجهة المنفذة','entity']];
      const diff = fields.filter(([,key]) => String(proposed[key] ?? '') !== String(work[key] ?? ''));
      return `<article class="admin-manager-item"><h4>${escapeHTML(work.title || 'منجز بلا عنوان')}</h4><small>صاحبة المنجز: ${escapeHTML(work.submitter_name || 'غير محدد')} · ${escapeHTML(new Date(request.created_at).toLocaleString('ar-SA'))}</small>
        <div class="edit-request-diff">${diff.length ? diff.map(([label,key]) => `<div class="edit-request-field"><strong>${escapeHTML(label)}</strong><div class="edit-request-old">الحالي: ${escapeHTML(work[key] ?? '—')}</div><div class="edit-request-new">المقترح: ${escapeHTML(proposed[key] ?? '—')}</div></div>`).join('') : '<p>لا توجد اختلافات ظاهرة في الحقول النصية.</p>'}</div>
        <div class="admin-review-actions"><button class="admin-status-btn approve" data-edit-request-accept="${escapeHTML(request.id)}" type="button">قبول التعديل</button><button class="admin-status-btn revise" data-edit-request-reject="${escapeHTML(request.id)}" type="button">رفض التعديل</button></div></article>`;
    }).join('') : '<div class="empty">لا توجد طلبات تعديل بانتظار المراجعة.</div>';

    const statusFilters = [
      { id: 'all', label: 'الكل' },
      { id: 'published', label: 'منشورة' },
      { id: 'pending', label: 'قيد المراجعة' },
      { id: 'needs_edit', label: 'بحاجة إلى تعديل' },
      { id: 'rejected', label: 'غير معتمدة' }
    ];
    const filterButtons = statusFilters.map(filter => {
      const count = filter.id === 'all'
        ? state.works.length
        : state.works.filter(work => adminStatusGroup(work.status) === filter.id).length;
      return `<button type="button" class="admin-filter-chip ${state.adminStatusFilter === filter.id ? 'active' : ''}" data-admin-filter="${filter.id}" aria-pressed="${state.adminStatusFilter === filter.id}">
        <span>${filter.label}</span><strong>${count}</strong></button>`;
    }).join('');

    const categoryOptions = [...new Set(state.works.map(work => String(work.category || '').trim()).filter(Boolean))].sort((a,b)=>a.localeCompare(b,'ar'));
    const visibleWorks = state.works.filter(work =>
      (state.adminStatusFilter === 'all' || adminStatusGroup(work.status) === state.adminStatusFilter) &&
      (state.adminCategoryFilter === 'all' || String(work.category || '').trim() === state.adminCategoryFilter)
    );
    const worksList = visibleWorks.length ? visibleWorks.map(work => `
      <article class="admin-manager-item admin-readonly-work">
        <div class="admin-readonly-work-heading">
          <h4>${escapeHTML(work.title || 'بدون عنوان')}</h4>
          <span class="status-badge ${statusClass(work.status)}">${escapeHTML(statusLabel(work.status))}</span>
        </div>
        <small>${escapeHTML(work.submitter_name || 'غير محدد')} · ${escapeHTML(work.category || 'بدون تصنيف')}</small>
        <p>${escapeHTML(work.description || '')}</p>
        <button type="button" class="admin-work-open-btn" data-admin-work-open="${escapeHTML(work.id)}" aria-expanded="false">فتح البطاقة وعرض التفاصيل</button>
        <div class="admin-work-actions">
          <label>تغيير الحالة
            <select data-admin-status-change="${escapeHTML(work.id)}">
              <option value="pending" ${work.status==='pending'?'selected':''}>قيد المراجعة</option>
              <option value="published" ${work.status==='published'?'selected':''}>منشورة / معتمدة</option>
              <option value="needs_edit" ${work.status==='needs_edit'?'selected':''}>بحاجة إلى تعديل</option>
              <option value="draft" ${work.status==='draft'?'selected':''}>غير معتمدة</option>
            </select>
          </label>
          <button type="button" class="admin-work-action-btn approve" data-admin-approve="${escapeHTML(work.id)}">اعتماد المنجز</button>
          <button type="button" class="admin-work-action-btn revise" data-admin-revise="${escapeHTML(work.id)}">إعادته للتعديل</button>
          <button type="button" class="admin-work-action-btn" data-admin-edit="${escapeHTML(work.id)}">تعديل المنجز</button>
          <button type="button" class="admin-work-action-btn danger" data-admin-delete="${escapeHTML(work.id)}">حذف المنجز</button>
        </div>
        <div class="admin-work-details" data-admin-work-details="${escapeHTML(work.id)}" hidden>
          <dl>
            <dt>تاريخ التنفيذ</dt><dd>${escapeHTML(work.achievement_date || '—')}</dd>
            <dt>الهدف</dt><dd>${escapeHTML(work.goal || '—')}</dd>
            <dt>الأثر والنتائج</dt><dd>${escapeHTML(work.impact || '—')}</dd>
            <dt>الفئة المستهدفة</dt><dd>${escapeHTML(work.audience || '—')}</dd>
            <dt>الجهة المنفذة</dt><dd>${escapeHTML(work.entity || '—')}</dd>
            <dt>القسم</dt><dd>${escapeHTML(work.department || '—')}</dd>
          </dl>
        </div>
      </article>`).join('') : '<div class="empty">لا توجد منجزات ضمن هذه الحالة.</div>';

    manager.innerHTML = `<h3>طلبات تعديل المنجزات</h3><p>المنجز الأصلي يبقى كما هو إلى أن تقبلي التعديل.</p><div class="admin-manager-list">${requestCards}</div>
      <h3 style="margin-top:28px">استعراض المنجزات حسب الحالة</h3>
      <p>اختاري حالة لعرض المنجزات التابعة لها. هذا القسم مخصص للعرض فقط ولا يغيّر بيانات المنجزات.</p>
      <div class="admin-status-filters" role="group" aria-label="تصفية المنجزات حسب الحالة">${filterButtons}</div>
      <label class="admin-category-filter">التصنيف:
        <select id="adminCategoryFilter"><option value="all">كل التصنيفات</option>${categoryOptions.map(category=>`<option value="${escapeHTML(category)}" ${state.adminCategoryFilter===category?'selected':''}>${escapeHTML(category)}</option>`).join('')}</select>
      </label>
      <div class="admin-manager-list admin-filtered-works" aria-live="polite">${worksList}</div>`;

    adminPage.querySelectorAll('.stats [data-admin-filter]').forEach(card => {
      const activate = () => {
        state.adminStatusFilter = card.dataset.adminFilter;
        renderAdminPanel();
      };
      card.onclick = activate;
      card.onkeydown = event => {
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault();
          activate();
        }
      };
    });
    manager.querySelectorAll('[data-admin-filter]').forEach(button => {
      button.addEventListener('click', () => {
        state.adminStatusFilter = button.dataset.adminFilter;
        renderAdminPanel();
      });
    });
    manager.querySelector('#adminCategoryFilter')?.addEventListener('change', event => { state.adminCategoryFilter = event.target.value; renderAdminPanel(); });
    manager.querySelectorAll('[data-admin-status-change]').forEach(select => select.addEventListener('change', async () => {
      const { error } = await supabase.from('achievements').update({status:select.value,updated_at:new Date().toISOString()}).eq('id',select.dataset.adminStatusChange);
      if(error){ alert('تعذر تحديث الحالة: '+error.message); await loadWorks(); return; }
      await loadWorks();
    }));
    manager.querySelectorAll('[data-admin-approve]').forEach(button => button.addEventListener('click', async () => {
      if (!confirm('اعتماد هذا المنجز ونشره؟')) return;
      button.disabled = true;
      const { error } = await supabase.from('achievements').update({status:'published',updated_at:new Date().toISOString()}).eq('id',button.dataset.adminApprove);
      if (error) { alert('تعذر اعتماد المنجز: ' + error.message); button.disabled = false; return; }
      await loadWorks();
    }));
    manager.querySelectorAll('[data-admin-revise]').forEach(button => button.addEventListener('click', async () => {
      if (!confirm('إعادة هذا المنجز إلى صاحبه لإجراء التعديل؟')) return;
      button.disabled = true;
      const { error } = await supabase.from('achievements').update({status:'needs_edit',updated_at:new Date().toISOString()}).eq('id',button.dataset.adminRevise);
      if (error) { alert('تعذر إعادة المنجز للتعديل: ' + error.message); button.disabled = false; return; }
      await loadWorks();
    }));
    manager.querySelectorAll('[data-admin-edit]').forEach(button => button.addEventListener('click', () => {
      const work=state.works.find(item=>String(item.id)===button.dataset.adminEdit); if(!work)return;
      $('#title').value=work.title||''; $('#category').value=work.category||''; $('#date').value=work.achievement_date||'';
      $('#owner').value=work.submitter_name||''; $('#description').value=work.description||''; $('#goal').value=work.goal||'';
      $('#achievementImpact').value=work.impact||''; $('#audience').value=work.audience||''; $('#entity').value=work.entity||'';
      $('#achievementSection').value=work.department||'works'; state.targetSection=work.department||'works';
      setAchievementFormMode(null); editingAchievementId=null; goToPage('add');
    }));
    manager.querySelectorAll('[data-admin-delete]').forEach(button => button.addEventListener('click', async () => {
      if(!confirm('هل أنتِ متأكدة من حذف هذا المنجز؟')) return;
      button.disabled=true;
      const {error}=await supabase.from('achievements').delete().eq('id',button.dataset.adminDelete);
      if(error){alert('تعذر حذف المنجز: '+error.message);button.disabled=false;return;}
      await loadWorks();
    }));
    manager.querySelectorAll('[data-admin-work-open]').forEach(button => button.addEventListener('click', () => {
      const details = manager.querySelector('[data-admin-work-details="' + button.dataset.adminWorkOpen + '"]');
      if (!details) return;
      const isOpen = !details.hidden;
      details.hidden = isOpen;
      button.setAttribute('aria-expanded', String(!isOpen));
      button.textContent = isOpen ? 'فتح البطاقة وعرض التفاصيل' : 'إغلاق تفاصيل البطاقة';
    }));
    manager.querySelectorAll('[data-edit-request-accept]').forEach(button => button.addEventListener('click', async () => { button.disabled = true; await reviewAchievementEditRequest(button.dataset.editRequestAccept, true); }));
    manager.querySelectorAll('[data-edit-request-reject]').forEach(button => button.addEventListener('click', async () => { button.disabled = true; await reviewAchievementEditRequest(button.dataset.editRequestReject, false); }));
  }

  /* =========================
     بدء الموقع
  ========================= */

  await loadCurrentUser();
  await loadWorks();
  await loadAboutSettings();

  showPage(
    location.hash.slice(1) || 'home'
  );

})();
