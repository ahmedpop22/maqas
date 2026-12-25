/* ahmod — تصميم شقة كاملة بالمقاسات + PDF للطباعة */
(function () {
  'use strict';

  /* ---------------- الوحدات (موثقة) ----------------
     وحدة الإحداثيات الواحدة = ١ سنتيمتر بالظبط.
     كل المقاسات في المكتبة بالسنتيمتر، والمساحات بتتحسب (سم/100)² = متر مربع.
     الشبكة = ١٠ سم حقيقية، واللزق كله على مضاعفات ٥ أو ١٠ سم — مفيش كسور. */
  var UNIT_CM = 1;      // ١ وحدة = ١ سم
  var WALL = 12;        // سمك الحيطة الخارجية (سم)
  var GRID = 10;        // شبكة الرسم = ١٠ سم
  var ST_T = 12;        // سمك الحيطة الداخلية الافتراضي (سم)
  var SNAP = 15;        // لزق في الحيطة
  var MIN_SIZE = 20;

  /* ---------------- مكتبة العفش القياسي ---------------- */
  var CATS = [
    { k: 'chairs',  n: 'كراسي' },
    { k: 'bed',     n: 'سراير ودواليب' },
    { k: 'living',  n: 'جلسات' },
    { k: 'tables',  n: 'طرابيزات' },
    { k: 'dining',  n: 'سفرة' },
    { k: 'kitchen', n: 'مطبخ' },
    { k: 'bath',    n: 'حمام' },
    { k: 'study',   n: 'مكتب' },
    { k: 'lighting',n: 'إضاءة' },
    { k: 'soft',    n: 'ستائر وسجاد' },
    { k: 'decor',   n: 'ديكور ونباتات' },
    { k: 'tech',    n: 'أجهزة' },
    { k: 'kids',    n: 'أطفال' },
    { k: 'outdoor', n: 'بلكونة' },
    { k: 'studio',  n: 'استوديو' },
    { k: 'entry',   n: 'مدخل' },
    { k: 'laundry', n: 'غسيل ومخزن' }
  ];

  var LIB = [
    { k: 'ch_dine',  n: 'كرسي سفرة',        w: 45, h: 50, cat: 'chairs', fam: 'chair', style: 'dining' },
    { k: 'ch_arm',   n: 'كرسي بمسند',       w: 50, h: 55, cat: 'chairs', fam: 'chair', style: 'arm' },
    { k: 'ch_office',n: 'كرسي مكتب',        w: 60, h: 60, cat: 'chairs', fam: 'chair', style: 'office' },
    { k: 'ch_plastic',n:'كرسي بلاستيك',     w: 45, h: 45, cat: 'chairs', fam: 'chair', style: 'plastic' },
    { k: 'ch_kid',   n: 'كرسي أطفال',       w: 35, h: 35, cat: 'chairs', fam: 'chair', style: 'plastic' },
    { k: 'ch_stool', n: 'كرسي بار',         w: 40, h: 40, cat: 'chairs', fam: 'chair', style: 'stool' },
    { k: 'bed180',   n: 'سرير كبير',        w: 180, h: 200, cat: 'bed', fam: 'bed', head: 'top' },
    { k: 'bed160',   n: 'سرير مزدوج',       w: 160, h: 200, cat: 'bed', fam: 'bed', head: 'top' },
    { k: 'bed100',   n: 'سرير فردي',        w: 100, h: 200, cat: 'bed', fam: 'bed', head: 'top' },
    { k: 'bed70',    n: 'سرير أطفال',       w: 70,  h: 140, cat: 'bed', fam: 'bed', head: 'top' },
    { k: 'ward3',    n: 'دولاب 3 ضلف',      w: 180, h: 60,  cat: 'bed', fam: 'ward', doors: 3 },
    { k: 'ward2',    n: 'دولاب 2 ضلف',      w: 120, h: 60,  cat: 'bed', fam: 'ward', doors: 2 },
    { k: 'night',    n: 'كومودينو',         w: 50,  h: 40,  cat: 'bed', fam: 'drawers' },
    { k: 'dresser',  n: 'تسريحة',           w: 120, h: 45,  cat: 'bed', fam: 'drawers', mirror: true },
    { k: 'bench',    n: 'بنش آخر السرير',   w: 120, h: 40,  cat: 'bed', fam: 'sofa' },
    { k: 'sofa3',    n: 'كنبة 3 مقاعد',     w: 220, h: 95,  cat: 'living', fam: 'sofa', seats: 3 },
    { k: 'sofa2',    n: 'كنبة مقعدين',      w: 160, h: 90,  cat: 'living', fam: 'sofa', seats: 2 },
    { k: 'armchair', n: 'فوتيه',            w: 90,  h: 85,  cat: 'living', fam: 'sofa', seats: 1 },
    { k: 'corner',   n: 'ركنة 5 مقاعد',     w: 260, h: 190, cat: 'living', fam: 'corner' },
    { k: 'coffee',   n: 'طاولة قهوة',       w: 100, h: 60,  cat: 'living', fam: 'table' },
    { k: 'side',     n: 'طاولة جانبية',     w: 45,  h: 45,  cat: 'living', fam: 'table' },
    { k: 'tv',       n: 'وحدة تلفزيون',     w: 180, h: 45,  cat: 'living', fam: 'tv' },
    { k: 'shelf',    n: 'مكتبة',            w: 90,  h: 35,  cat: 'living', fam: 'shelf' },
    { k: 'console',  n: 'كونسول',           w: 120, h: 35,  cat: 'living', fam: 'drawers' },
    { k: 'rug',      n: 'سجادة',            w: 200, h: 150, cat: 'living', fam: 'rug' },
    { k: 'dtable6',  n: 'طاولة سفرة 6 أفراد', w: 160, h: 90, cat: 'dining', fam: 'dtable', chairs: 6 },
    { k: 'dtable4',  n: 'طاولة سفرة 4 أفراد', w: 120, h: 80, cat: 'dining', fam: 'dtable', chairs: 4 },
    { k: 'dchair',   n: 'كرسي سفرة',        w: 45,  h: 50,  cat: 'dining', fam: 'chair', style: 'dining' },
    { k: 'buffet',   n: 'بوفيه',            w: 180, h: 45,  cat: 'dining', fam: 'drawers' },
    { k: 'cupboard', n: 'دولاب سفرة',       w: 120, h: 45,  cat: 'dining', fam: 'ward', doors: 2 },
    { k: 'kunit',    n: 'وحدة مطبخ',        w: 60,  h: 60,  cat: 'kitchen', fam: 'counter' },
    { k: 'counter',  n: 'رخامة مطبخ',       w: 120, h: 60,  cat: 'kitchen', fam: 'counter' },
    { k: 'sink',     n: 'حوض مطبخ',         w: 80,  h: 60,  cat: 'kitchen', fam: 'ksink' },
    { k: 'stove',    n: 'بوتاجاز',          w: 60,  h: 60,  cat: 'kitchen', fam: 'stove' },
    { k: 'fridge',   n: 'ثلاجة',            w: 70,  h: 70,  cat: 'kitchen', fam: 'fridge' },
    { k: 'dishwash', n: 'غسالة أطباق',      w: 60,  h: 60,  cat: 'kitchen', fam: 'washer' },
    { k: 'bath',     n: 'بانيو',            w: 170, h: 75,  cat: 'bath', fam: 'bath' },
    { k: 'shower',   n: 'دش',               w: 90,  h: 90,  cat: 'bath', fam: 'shower' },
    { k: 'basin',    n: 'قاعدة حوض',        w: 60,  h: 45,  cat: 'bath', fam: 'basin' },
    { k: 'wc',       n: 'تواليت',           w: 40,  h: 65,  cat: 'bath', fam: 'wc' },
    { k: 'washer',   n: 'غسالة',            w: 60,  h: 60,  cat: 'bath', fam: 'washer' },
    { k: 'desk',     n: 'مكتب',             w: 140, h: 70,  cat: 'study', fam: 'desk' },
    { k: 'deskchair',n: 'كرسي مكتب',        w: 60,  h: 60,  cat: 'study', fam: 'chair', style: 'office' },
    { k: 'desksmall',n: 'مكتب طالب',        w: 120, h: 60,  cat: 'study', fam: 'desk' },
    { k: 'bookcase', n: 'رف كتب',           w: 80,  h: 30,  cat: 'study', fam: 'shelf' },
    { k: 'files',    n: 'درج ملفات',        w: 45,  h: 50,  cat: 'study', fam: 'drawers' },
    { k: 'desk_mgr', n: 'مكتب مدير',        w: 180, h: 80,  cat: 'study', fam: 'desk' },
    { k: 'meeting',  n: 'اجتماعات', w: 240, h: 110, cat: 'study', fam: 'dtable', chairs: 8 },
    { k: 'reception',n: 'ريسيبشن',           w: 200, h: 80,  cat: 'study', fam: 'reception' },
    { k: 'lobby',    n: 'كنبة استقبال',     w: 180, h: 85,  cat: 'study', fam: 'sofa', seats: 3 },
    { k: 'partition',n: 'بارتشن فاصل',      w: 120, h: 10,  cat: 'study', fam: 'partition' },
    { k: 'cabinet',  n: 'خزانة ملفات',      w: 90,  h: 45,  cat: 'study', fam: 'drawers' },
    { k: 'printer',  n: 'ماكينة تصوير',     w: 60,  h: 60,  cat: 'study', fam: 'printer' },

    /* طرابيزات */
    { k: 't_round',  n: 'ترابيزة مستديرة',  w: 120, h: 120, cat: 'tables', fam: 'rtable', al: 'طاولة طرابيزة' },
    { k: 't_coffee_sq', n: 'ترابيزة قهوة مربعة', w: 70, h: 70, cat: 'tables', fam: 'table', al: 'طاولة' },
    { k: 't_nest',   n: 'طاولة نست',        w: 50,  h: 40,  cat: 'tables', fam: 'table', al: 'طاولة' },
    { k: 't_console',n: 'كونسول ضيق',       w: 100, h: 30,  cat: 'tables', fam: 'drawers' },
    { k: 't_bar',    n: 'ترابيزة بار',       w: 120, h: 50,  cat: 'tables', fam: 'table' },
    { k: 't_long',   n: 'طاولة جانبية طويلة', w: 140, h: 40, cat: 'tables', fam: 'table' },

    /* إضاءة */
    { k: 'lamp_floor', n: 'أباجورة أرضية',  w: 40,  h: 40,  cat: 'lighting', fam: 'lamp', al: 'لمبة إضاءة' },
    { k: 'lamp_table', n: 'أباجورة صغيرة',  w: 25,  h: 25,  cat: 'lighting', fam: 'lamp', al: 'لمبة إضاءة' },
    { k: 'chandelier', n: 'نجفة',           w: 60,  h: 60,  cat: 'lighting', fam: 'lamp', al: 'لمبة إضاءة' },
    { k: 'spot',     n: 'سبوت إضاءة',       w: 20,  h: 20,  cat: 'lighting', fam: 'lamp', al: 'لمبة' },
    { k: 'sconce',   n: 'إضاءة حائط',       w: 25,  h: 12,  cat: 'lighting', fam: 'strip' },
    { k: 'led',      n: 'شريط إضاءة',       w: 150, h: 10,  cat: 'lighting', fam: 'strip' },

    /* ستائر وسجاد */
    { k: 'curtain',  n: 'ستارة',            w: 200, h: 12,  cat: 'soft', fam: 'curtain', al: 'ستائر' },
    { k: 'curtain_s',n: 'ستارة شباك',       w: 120, h: 12,  cat: 'soft', fam: 'curtain', al: 'ستائر' },
    { k: 'rug_round',n: 'سجادة مستديرة',    w: 200, h: 200, cat: 'soft', fam: 'rug_round', al: 'سجاد' },
    { k: 'rug_runner',n:'سجادة ممر',        w: 300, h: 80,  cat: 'soft', fam: 'rug', al: 'سجاد' },
    { k: 'rug_small',n: 'سجادة صغيرة',      w: 120, h: 80,  cat: 'soft', fam: 'rug', al: 'سجاد' },

    /* ديكور ونباتات */
    { k: 'plant_l',  n: 'نبات كبير',        w: 60,  h: 60,  cat: 'decor', fam: 'plant', al: 'شجرة زرع' },
    { k: 'plant_s',  n: 'نبات صغير',        w: 35,  h: 35,  cat: 'decor', fam: 'plant', al: 'زرع' },
    { k: 'vase',     n: 'فازة',             w: 25,  h: 25,  cat: 'decor', fam: 'plant' },
    { k: 'mirror',   n: 'مرآة',             w: 80,  h: 10,  cat: 'decor', fam: 'art', al: 'مراية' },
    { k: 'painting', n: 'لوحة',             w: 100, h: 10,  cat: 'decor', fam: 'art', al: 'برواز صورة' },
    { k: 'shelf_wall', n: 'رف حائط',        w: 90,  h: 20,  cat: 'decor', fam: 'shelf' },
    { k: 'divider',  n: 'بارتشن ديكور',     w: 160, h: 12,  cat: 'decor', fam: 'partition', al: 'فاصل' },
    { k: 'stairs',   n: 'سلم',              w: 110, h: 280, cat: 'decor', fam: 'stairs', al: 'درج سلم' },
    { k: 'column',   n: 'عمود',             w: 40,  h: 40,  cat: 'decor', fam: 'box' },

    /* أجهزة */
    { k: 'tv_wall',  n: 'شاشة معلقة',       w: 120, h: 10,  cat: 'tech', fam: 'tv', al: 'تلفزيون تليفزيون' },
    { k: 'speaker',  n: 'سماعة',            w: 40,  h: 40,  cat: 'tech', fam: 'box', al: 'سبيكر صوت' },
    { k: 'ac',       n: 'تكييف',            w: 90,  h: 25,  cat: 'tech', fam: 'box', al: 'مكيف' },
    { k: 'pc',       n: 'كمبيوتر',          w: 50,  h: 50,  cat: 'tech', fam: 'box', al: 'لابتوب' },

    /* أطفال */
    { k: 'crib',     n: 'سرير بيبي',        w: 70,  h: 130, cat: 'kids', fam: 'bed', head: 'top', al: 'سرير أطفال' },
    { k: 'kid_desk', n: 'مكتب أطفال',       w: 90,  h: 50,  cat: 'kids', fam: 'desk', al: 'مكتب دراسي' },
    { k: 'toy_box',  n: 'صندوق ألعاب',      w: 80,  h: 45,  cat: 'kids', fam: 'drawers', al: 'لعب' },
    { k: 'kid_shelf',n: 'رف ألعاب',         w: 80,  h: 30,  cat: 'kids', fam: 'shelf' },

    /* بلكونة وخارجي */
    { k: 'b_chair',  n: 'كرسي بلكونة',      w: 55,  h: 55,  cat: 'outdoor', fam: 'chair', style: 'plastic' },
    { k: 'b_table',  n: 'ترابيزة بلكونة',   w: 70,  h: 70,  cat: 'outdoor', fam: 'rtable' },
    { k: 'swing',    n: 'هزاز',             w: 100, h: 60,  cat: 'outdoor', fam: 'sofa', seats: 1 },

    /* استوديو تلفزيوني */
    { k: 'cyclo',    n: 'خلفية سايكلوراما', w: 500, h: 30,  cat: 'studio', fam: 'cyclo', al: 'خلفية تصوير' },
    { k: 'camera',   n: 'كاميرا',           w: 70,  h: 70,  cat: 'studio', fam: 'camera', al: 'كاميرا تصوير' },
    { k: 'light_stand', n: 'كشاف إضاءة',    w: 60,  h: 60,  cat: 'studio', fam: 'light', al: 'إضاءة استوديو' },
    { k: 'tvdesk',   n: 'مكتب تقديم',       w: 180, h: 70,  cat: 'studio', fam: 'reception', al: 'مكتب مذيع' },
    { k: 'monitors', n: 'شاشات مراقبة',     w: 180, h: 45,  cat: 'studio', fam: 'monitors', al: 'شاشات كنترول' },
    { k: 'mixer',    n: 'مكتب كنترول',      w: 200, h: 70,  cat: 'studio', fam: 'desk', al: 'كنترول ميكسر' },
    { k: 'mic',      n: 'مايك',             w: 45,  h: 45,  cat: 'studio', fam: 'mic', al: 'ميكروفون' },
    { k: 'screen',   n: 'شاشة عرض',         w: 120, h: 22,  cat: 'studio', fam: 'tv',  al: 'شاشات' },

    /* إضافات للفئات القديمة */
    { k: 'ward4',    n: 'دولاب 4 ضلف',      w: 240, h: 60,  cat: 'bed', fam: 'ward', doors: 4, al: 'خزانة دولاب' },
    { k: 'island',   n: 'جزيرة مطبخ',       w: 180, h: 90,  cat: 'kitchen', fam: 'counter', al: 'مطبخ' },
    { k: 'micro',    n: 'ميكروويف',         w: 60,  h: 40,  cat: 'kitchen', fam: 'box' },
    { k: 'wmachine', n: 'غسالة ملابس',      w: 60,  h: 60,  cat: 'kitchen', fam: 'washer', al: 'غسالة' },
    { k: 'jacuzzi',  n: 'بانيو كبير',       w: 180, h: 90,  cat: 'bath', fam: 'bath', al: 'بانيو' },
    { k: 'bath_cab', n: 'خزانة حمام',       w: 60,  h: 40,  cat: 'bath', fam: 'drawers', al: 'خزانة' },
    { k: 'whiteboard', n: 'سبورة',          w: 150, h: 12,  cat: 'study', fam: 'art', al: 'بورد' },
    { k: 'sofa_bed', n: 'كنبة سرير',        w: 200, h: 95,  cat: 'living', fam: 'sofa', seats: 3, al: 'صوفا' },
    { k: 'recliner', n: 'كرسي استرخاء',     w: 85,  h: 85,  cat: 'living', fam: 'chair', style: 'arm' },
    { k: 'tv_long',  n: 'وحدة تلفزيون كبيرة', w: 240, h: 45, cat: 'living', fam: 'tv', al: 'تلفزيون' },

    /* ===== دفعة ٢: بدائل ومقاسات لكل نوع ===== */

    /* سراير */
    { k: 'bed200',   n: 'سرير ٢٠٠',      w: 200, h: 200, cat: 'bed', fam: 'bed', head: 'top', al: 'سراير كينج' },
    { k: 'bed140',   n: 'سرير ١٤٠',     w: 140, h: 200, cat: 'bed', fam: 'bed', head: 'top', al: 'سراير' },
    { k: 'bed120',   n: 'سرير ١٢٠',      w: 120, h: 200, cat: 'bed', fam: 'bed', head: 'top', al: 'سراير' },
    { k: 'bed90',    n: 'سرير ٩٠',       w: 90,  h: 190, cat: 'bed', fam: 'bed', head: 'top', al: 'سراير فردي' },
    { k: 'bed_sofa', n: 'سرير كنبة',          w: 190, h: 100, cat: 'living', fam: 'bed', head: 'top', al: 'كنبة سرير صوفا' },
    { k: 'bed_bunk', n: 'سرير دورين',         w: 100, h: 200, cat: 'kids', fam: 'bed', head: 'top', al: 'سراير اطفال دورين' },

    /* دواليب وتسريحات */
    { k: 'ward150',  n: 'دولاب ١٥٠',          w: 150, h: 60,  cat: 'bed', fam: 'ward', doors: 2, al: 'دواليب خزانة' },
    { k: 'ward200',  n: 'دولاب ٢٠٠',          w: 200, h: 60,  cat: 'bed', fam: 'ward', doors: 3, al: 'دواليب خزانة' },
    { k: 'ward240',  n: 'دولاب ٢٤٠ سحاب',     w: 240, h: 62,  cat: 'bed', fam: 'ward', doors: 4, al: 'دواليب سحاب' },
    { k: 'ward_corner', n: 'دولاب ركنة',      w: 120, h: 120, cat: 'bed', fam: 'ward', doors: 2, al: 'دواليب ركنة' },
    { k: 'night40',  n: 'كومودينو ٤٠',        w: 40,  h: 40,  cat: 'bed', fam: 'drawers', al: 'كومودينوهات' },
    { k: 'night60',  n: 'كومودينو ٦٠',        w: 60,  h: 45,  cat: 'bed', fam: 'drawers', al: 'كومودينوهات' },

    /* كنبات */
    { k: 'sofa1',    n: 'كنبة مقعد',          w: 90,  h: 85,  cat: 'living', fam: 'sofa', seats: 1, al: 'صوفا فوتيه' },
    { k: 'sofa4',    n: 'كنبة ٤ مقاعد',       w: 280, h: 95,  cat: 'living', fam: 'sofa', seats: 4, al: 'صوفا' },
    { k: 'sofa_corner', n: 'كنبة ركنة L',     w: 260, h: 200, cat: 'living', fam: 'corner', seats: 4, al: 'ركنة صوفا كورنر' },
    { k: 'sofa_chaise', n: 'كنبة شيزلونج',    w: 240, h: 160, cat: 'living', fam: 'sofa', seats: 3, al: 'شيز صوفا' },

    /* سفرة */
    { k: 'd_tbl4',   n: 'سفرة ٤ أفراد',       w: 120, h: 80,  cat: 'dining', fam: 'dtable', chairs: 4, al: 'ترابيزة طعام مائدة' },
    { k: 'd_tbl6',   n: 'سفرة ٦ أفراد',       w: 160, h: 90,  cat: 'dining', fam: 'dtable', chairs: 6, al: 'ترابيزة طعام مائدة' },
    { k: 'd_tbl8',   n: 'سفرة ٨ أفراد',       w: 220, h: 100, cat: 'dining', fam: 'dtable', chairs: 8, al: 'ترابيزة طعام مائدة' },
    { k: 'd_round4', n: 'سفرة دايرة ٤',       w: 110, h: 110, cat: 'dining', fam: 'dtable', chairs: 4, al: 'ترابيزة دايرة طعام' },
    { k: 'd_round6', n: 'سفرة دايرة ٦',       w: 140, h: 140, cat: 'dining', fam: 'dtable', chairs: 6, al: 'ترابيزة دايرة طعام' },
    { k: 'd_bar',    n: 'ترابيزة بار',        w: 160, h: 50,  cat: 'dining', fam: 'dtable', chairs: 4, al: 'بار مرتفعة' },

    /* مكاتب */
    { k: 'desk100',  n: 'مكتب ١٠٠',           w: 100, h: 60,  cat: 'study', fam: 'desk', al: 'مكاتب' },
    { k: 'desk120',  n: 'مكتب ١٢٠',           w: 120, h: 60,  cat: 'study', fam: 'desk', al: 'مكاتب' },
    { k: 'desk160',  n: 'مكتب ١٦٠',           w: 160, h: 70,  cat: 'study', fam: 'desk', al: 'مكاتب' },
    { k: 'desk_l',   n: 'مكتب ركنة L',        w: 160, h: 140, cat: 'study', fam: 'desk', al: 'مكاتب ركنة' },
    { k: 'desk_rec', n: 'كاونتر استقبال',     w: 220, h: 70,  cat: 'study', fam: 'reception', al: 'ريسيبشن كاونتر' },

    /* وحدات تلفزيون */
    { k: 'tv120',    n: 'تلفزيون ١٢٠',   w: 120, h: 40,  cat: 'living', fam: 'tv', al: 'تلفزيون شاشة' },
    { k: 'tv240',    n: 'تلفزيون ٢٤٠',   w: 240, h: 45,  cat: 'living', fam: 'tv', al: 'تلفزيون شاشة' },

    /* مطبخ */
    { k: 'kc60',     n: 'مطبخ ٦٠',       w: 60,  h: 60,  cat: 'kitchen', fam: 'counter', al: 'مطابخ كاونتر' },
    { k: 'kc120',    n: 'مطبخ ١٢٠',      w: 120, h: 60,  cat: 'kitchen', fam: 'counter', al: 'مطابخ كاونتر' },
    { k: 'kc180',    n: 'مطبخ ١٨٠',      w: 180, h: 60,  cat: 'kitchen', fam: 'counter', al: 'مطابخ كاونتر' },
    { k: 'kc240',    n: 'مطبخ ٢٤٠',      w: 240, h: 60,  cat: 'kitchen', fam: 'counter', al: 'مطابخ كاونتر' },
    { k: 'k_island', n: 'جزيرة مطبخ',         w: 180, h: 90,  cat: 'kitchen', fam: 'counter', al: 'مطبخ ايسلاند' },
    { k: 'ksink60',  n: 'حوض مطبخ ٦٠',        w: 60,  h: 60,  cat: 'kitchen', fam: 'ksink', al: 'حوض مغسلة مطبخ' },
    { k: 'ksink90',  n: 'حوض ٩٠ دبل',    w: 90,  h: 60,  cat: 'kitchen', fam: 'ksink', al: 'حوض مغسلة مطبخ' },
    { k: 'stove60',  n: 'بوتاجاز ٦٠',         w: 60,  h: 60,  cat: 'kitchen', fam: 'stove', al: 'فرن بوتاجاز' },
    { k: 'stove90',  n: 'بوتاجاز ٩٠',         w: 90,  h: 60,  cat: 'kitchen', fam: 'stove', al: 'فرن بوتاجاز' },
    { k: 'fridge60', n: 'تلاجة ٦٠',           w: 60,  h: 65,  cat: 'kitchen', fam: 'fridge', al: 'ثلاجة براد' },
    { k: 'fridge70', n: 'تلاجة ٧٠ دبل',       w: 70,  h: 70,  cat: 'kitchen', fam: 'fridge', al: 'ثلاجة براد' },
    { k: 'washer60', n: 'غسالة ٦٠',           w: 60,  h: 60,  cat: 'kitchen', fam: 'washer', al: 'غسالات' },

    /* حمام */
    { k: 'wc_wall',  n: 'تواليت معلق',        w: 38,  h: 55,  cat: 'bath', fam: 'wc', al: 'مرحاض قاعدة' },
    { k: 'basin80',  n: 'حوض ٨٠ دبل',         w: 80,  h: 48,  cat: 'bath', fam: 'basin', al: 'مغسلة حوض' },
    { k: 'shower90', n: 'دش ٩٠',              w: 90,  h: 90,  cat: 'bath', fam: 'shower', al: 'شاور دش' },
    { k: 'shower100',n: 'دش ١٠٠',             w: 100, h: 100, cat: 'bath', fam: 'shower', al: 'شاور دش' },
    { k: 'bathtub150',n: 'بانيو ١٥٠',         w: 150, h: 75,  cat: 'bath', fam: 'bath', al: 'حوض استحمام' },
    { k: 'bathtub170',n: 'بانيو ١٧٠',         w: 170, h: 80,  cat: 'bath', fam: 'bath', al: 'حوض استحمام' },

    /* أجهزة وديكور */
    { k: 'ac_split', n: 'تكييف سبليت',        w: 100, h: 30,  cat: 'tech', fam: 'box', al: 'مكيف تكييف' },
    { k: 'water_heater', n: 'سخان مياه',      w: 45,  h: 45,  cat: 'tech', fam: 'box', al: 'سخان' },
    { k: 'plant_xl', n: 'نبات ضخم',           w: 90,  h: 90,  cat: 'decor', fam: 'plant', al: 'زرع' },
    { k: 'desk_lamp',n: 'أباجورة مكتب',       w: 25,  h: 25,  cat: 'lighting', fam: 'lamp', al: 'لمبة' },
    { k: 'curtain_l',n: 'ستارة طولية',        w: 15,  h: 220, cat: 'soft', fam: 'curtain', al: 'ستاير' },
    { k: 'rug_l',    n: 'سجادة كبيرة',        w: 240, h: 170, cat: 'soft', fam: 'rug', al: 'سجاد موكيت' },
    { k: 'out_chair',n: 'كرسي بلكونة',        w: 55,  h: 55,  cat: 'outdoor', fam: 'chair', style: 'plastic', al: 'كراسي خارجية' },
    { k: 'out_table',n: 'ترابيزة بلكونة',     w: 70,  h: 70,  cat: 'outdoor', fam: 'rtable', al: 'طاولة خارجية' },

    /* ===== دفعة ٣: أشكال ومقاسات إضافية لكل نوع ===== */

    /* سراير */
    { k: 'bed_king220', n: 'سرير كينج كبير',  w: 200, h: 220, cat: 'bed', fam: 'bed', head: 'top', al: 'سراير كبيرة كينج' },
    { k: 'bed_round',   n: 'سرير دائري',      w: 220, h: 220, cat: 'bed', fam: 'bedRound', al: 'سراير دايرة رومانسية' },
    { k: 'bed_daybed',  n: 'سرير نهاري',      w: 90,  h: 190, cat: 'living', fam: 'bed', head: 'top', al: 'ديبد سرير' },

    /* كنبات بأشكال L و U */
    { k: 'sofa140',   n: 'كنبة مقعدين ١٤٠',  w: 140, h: 85,  cat: 'living', fam: 'sofa', seats: 2, al: 'صوفا' },
    { k: 'sofa_l_r',  n: 'كنبة ركنة L يمين',  w: 280, h: 200, cat: 'living', fam: 'sofaL', leg: 'r', seats: 5, al: 'ركنة كورنر صوفا L' },
    { k: 'sofa_l_l',  n: 'كنبة ركنة L شمال',  w: 280, h: 200, cat: 'living', fam: 'sofaL', leg: 'l', seats: 5, al: 'ركنة كورنر صوفا L' },
    { k: 'sofa_u',    n: 'كنبة U كبيرة',      w: 300, h: 220, cat: 'living', fam: 'sofaU', seats: 6, al: 'صوفا يو ركنة' },
    { k: 'chaise_long', n: 'شيزلونج طويل',    w: 85,  h: 170, cat: 'living', fam: 'sofa', seats: 1, al: 'شيز صوفا استرخاء' },

    /* سفرة بأشكال دايرة وبيضاوية */
    { k: 'd_round8',  n: 'سفرة دايرة ٨',      w: 160, h: 160, cat: 'dining', fam: 'dtableR', chairs: 8, al: 'ترابيزة دايرة طعام' },
    { k: 'd_round10', n: 'سفرة دايرة ١٠',     w: 180, h: 180, cat: 'dining', fam: 'dtableR', chairs: 10, al: 'ترابيزة دايرة طعام' },
    { k: 'd_oval6',   n: 'سفرة بيضاوية ٦',    w: 180, h: 110, cat: 'dining', fam: 'dtableO', chairs: 6, al: 'ترابيزة بيضاوية طعام' },
    { k: 'd_oval8',   n: 'سفرة بيضاوية ٨',    w: 220, h: 120, cat: 'dining', fam: 'dtableO', chairs: 8, al: 'ترابيزة بيضاوية طعام' },
    { k: 'd_tbl10',   n: 'سفرة ١٠ أفراد',     w: 260, h: 110, cat: 'dining', fam: 'dtable', chairs: 10, al: 'ترابيزة طعام كبيرة' },

    /* مكاتب */
    { k: 'desk90',    n: 'مكتب ٩٠',           w: 90,  h: 55,  cat: 'study', fam: 'desk', al: 'مكاتب صغيرة' },
    { k: 'desk_l_r',  n: 'مكتب ركنة L يمين',  w: 160, h: 140, cat: 'study', fam: 'deskL', leg: 'r', al: 'مكتب كورنر ركنة' },
    { k: 'desk_l_l',  n: 'مكتب ركنة L شمال',  w: 160, h: 140, cat: 'study', fam: 'deskL', leg: 'l', al: 'مكتب كورنر ركنة' },

    /* وحدات تلفزيون */
    { k: 'tv160',     n: 'تلفزيون ١٦٠',       w: 160, h: 42,  cat: 'living', fam: 'tv', al: 'تلفزيون شاشة وحدة' },
    { k: 'tv_corner', n: 'تلفزيون ركنة',      w: 140, h: 140, cat: 'living', fam: 'tvC', al: 'تلفزيون كورنر ركنة' },

    /* مطبخ L */
    { k: 'k_l_240',   n: 'مطبخ L ٢٤٠',        w: 240, h: 180, cat: 'kitchen', fam: 'counterL', al: 'مطابخ كورنر' },
    { k: 'k_l_300',   n: 'مطبخ L ٣٠٠',        w: 300, h: 200, cat: 'kitchen', fam: 'counterL', al: 'مطابخ كورنر' },
    { k: 'k_run300',  n: 'مطبخ ممر ٣٠٠',      w: 300, h: 60,  cat: 'kitchen', fam: 'counter', al: 'مطابخ ممر' },

    /* دواليب */
    { k: 'ward_corner2', n: 'دولاب ركنة L',   w: 180, h: 180, cat: 'bed', fam: 'wardC', al: 'دواليب ركنة كورنر' },
    { k: 'ward_slide200', n: 'دولاب سحاب ٢٠٠', w: 200, h: 62, cat: 'bed', fam: 'ward', doors: 2, al: 'دواليب سحاب خزانة' },

    /* حمام */
    { k: 'shower_corner',  n: 'دش ركنة ٩٠',   w: 90,  h: 90,  cat: 'bath', fam: 'showerC', al: 'شاور دش ركنة' },
    { k: 'shower_corner100', n: 'دش ركنة ١٠٠', w: 100, h: 100, cat: 'bath', fam: 'showerC', al: 'شاور دش ركنة' },
    { k: 'tub_corner', n: 'بانيو ركنة',       w: 140, h: 140, cat: 'bath', fam: 'bathC', al: 'حوض استحمام ركنة' },
    { k: 'vanity_double', n: 'حوض دبل ١٢٠',   w: 120, h: 50,  cat: 'bath', fam: 'vanity2', al: 'مغسلة حوض دبل' },
    { k: 'vanity_single', n: 'حوض ٧٠',        w: 70,  h: 48,  cat: 'bath', fam: 'basin', al: 'مغسلة حوض' },

    /* مدخل */
    { k: 'shoe_cab',  n: 'جزامة',             w: 100, h: 35,  cat: 'entry', fam: 'drawers', al: 'جزامة احذية مدخل' },
    { k: 'console_entry', n: 'كونسول مدخل',   w: 120, h: 35,  cat: 'entry', fam: 'drawers', al: 'كونسول مدخل' },
    { k: 'coat_rack', n: 'شماعة هدوم',        w: 90,  h: 30,  cat: 'entry', fam: 'shelf', al: 'شماعة مدخل' },
    { k: 'entry_bench', n: 'بنش مدخل',        w: 110, h: 40,  cat: 'entry', fam: 'sofa', seats: 2, al: 'بنش مدخل' },
    { k: 'mirror_tall', n: 'مرآة طويلة',      w: 60,  h: 10,  cat: 'entry', fam: 'art', al: 'مراية مدخل' },
    { k: 'rug_entry', n: 'سجادة مدخل',        w: 120, h: 80,  cat: 'entry', fam: 'rug', al: 'سجاد مدخل' },

    /* غسيل ومخزن */
    { k: 'washer_dryer', n: 'غسالة ومجفف',    w: 120, h: 60,  cat: 'laundry', fam: 'washer', al: 'غسالات مجفف' },
    { k: 'laundry_sink', n: 'حوض غسيل',       w: 60,  h: 60,  cat: 'laundry', fam: 'ksink', al: 'حوض غسيل' },
    { k: 'storage_shelf', n: 'رف تخزين',      w: 120, h: 45,  cat: 'laundry', fam: 'shelf', al: 'رفوف مخزن تخزين' },
    { k: 'freezer',   n: 'فريزر',             w: 70,  h: 70,  cat: 'laundry', fam: 'fridge', al: 'فريزر تجميد' },
    { k: 'broom_cab', n: 'خزانة أدوات',       w: 60,  h: 40,  cat: 'laundry', fam: 'drawers', al: 'خزانة ادوات نظافة' },
    { k: 'drying_rack', n: 'منشر هدوم',       w: 100, h: 45,  cat: 'laundry', fam: 'partition', al: 'منشر غسيل' },

    /* رفوف وسلالم وأعمدة */
    { k: 'bookcase_l', n: 'رفوف ركنة L',      w: 120, h: 120, cat: 'study', fam: 'shelfL', al: 'رف كتب ركنة' },
    { k: 'stairs_l',  n: 'سلم L',             w: 200, h: 180, cat: 'decor', fam: 'stairsL', al: 'درج سلم دورين' },
    { k: 'column_round', n: 'عمود دائري',     w: 40,  h: 40,  cat: 'decor', fam: 'colRound', al: 'عمود خرسانة' },
    { k: 'bar_counter', n: 'بار',             w: 180, h: 60,  cat: 'living', fam: 'counter', al: 'بار مشروبات' },
    { k: 'piano',     n: 'بيانو',             w: 150, h: 60,  cat: 'living', fam: 'piano', al: 'بيانو موسيقى' },

    /* أطفال وخارجي */
    { k: 'kid_play_rug', n: 'سجادة لعب',      w: 180, h: 140, cat: 'kids', fam: 'rug', al: 'سجاد لعب اطفال' },
    { k: 'out_sofa',  n: 'كنبة بلكونة',       w: 150, h: 80,  cat: 'outdoor', fam: 'sofa', seats: 2, al: 'صوفا خارجية' },
    { k: 'out_umbrella', n: 'شمسية',          w: 250, h: 250, cat: 'outdoor', fam: 'lamp', al: 'شمسية مظلة' },
    { k: 'out_planter', n: 'حوض زرع',         w: 100, h: 50,  cat: 'outdoor', fam: 'plant', al: 'اصيص زرع' }
  ];
  var BY_KEY = {};
  LIB.forEach(function (f) { BY_KEY[f.k] = f; });

  var ROOM_PRESETS = [
    { n: 'صالة', w: 5, h: 4.2 },
    { n: 'أوضة نوم', w: 4, h: 3.6 },
    { n: 'أوضة أطفال', w: 3.5, h: 3 },
    { n: 'سفرة', w: 4, h: 3.5 },
    { n: 'مطبخ', w: 3.5, h: 3 },
    { n: 'حمام', w: 2.4, h: 1.8 },
    { n: 'أوضة ضيوف', w: 4.5, h: 4 },
    { n: 'مكتب', w: 3.5, h: 3 },
    { n: 'بلكونة', w: 3, h: 1.5 },
    { n: 'طرقة', w: 4, h: 1.4 }
  ];

  /* ---------------- الحالة ---------------- */
  var KEY = 'ahmod.v2';
  var FLOOR_NAMES = ['الدور الأرضي', 'الدور الأول', 'الدور الثاني', 'الدور الثالث', 'الدور الرابع', 'الروف', 'البدروم'];
  var qs = null;
  try { qs = new URLSearchParams(location.search); } catch (e) { qs = null; }
  var viewSlug = qs ? (qs.get('view') || '').trim().toLowerCase() : '';
  var copySlug = qs ? (qs.get('copy') || '').trim().toLowerCase() : '';
  var state = load();
  var ui = { sel: null, mode: 'furn', cat: 'bed', q: '', zoom: 1, panX: 0, panY: 0, dragging: null, wallTool: 'wall' };

  function uid(p) { return (p || 'id') + Math.random().toString(36).slice(2, 8); }
  function load() {
    var d = null;
    try {
      var raw = localStorage.getItem(KEY);
      if (raw) d = JSON.parse(raw);
    } catch (e) {}
    if (!d || typeof d !== 'object') d = {};
    if (!Array.isArray(d.floors)) {
      d.floors = [{ id: uid('f'), name: FLOOR_NAMES[0], rooms: Array.isArray(d.rooms) ? d.rooms : [] }];
    }
    d.floors.forEach(function (f, i) {
      if (!f || typeof f !== 'object') f = d.floors[i] = {};
      if (!Array.isArray(f.rooms)) f.rooms = [];
      if (!Array.isArray(f.walls)) f.walls = [];
      if (!Array.isArray(f.openings)) f.openings = [];
      if (!Array.isArray(f.columns)) f.columns = [];
      if (!f.id) f.id = uid('f');
      if (!f.name) f.name = FLOOR_NAMES[i] || ('دور ' + (i + 1));
    });
    if (!d.floors.length) d.floors.push({ id: uid('f'), name: FLOOR_NAMES[0], rooms: [] });
    if (typeof d.active !== 'number' || d.active < 0 || d.active >= d.floors.length) d.active = 0;
    if (typeof d.project !== 'string') d.project = '';
    if (typeof d.client !== 'string') d.client = '';
    if (typeof d.designer !== 'string') d.designer = '';
    d.rooms = d.floors[d.active].rooms;
    return d;
  }
  var saveTimer = null;
  function save() {
    clearTimeout(saveTimer);
    saveTimer = setTimeout(function () {
      try {
        if (state.floors && state.floors[state.active]) state.floors[state.active].rooms = state.rooms;
        localStorage.setItem(KEY, JSON.stringify(state));
      } catch (e) {}
      syncProject();
      commitHistory();
    }, 120);
  }
  function saveNow() {
    clearTimeout(saveTimer);
    try {
      if (state.floors && state.floors[state.active]) state.floors[state.active].rooms = state.rooms;
      localStorage.setItem(KEY, JSON.stringify(state));
    } catch (e) {}
    syncProject();
  }

  /* ---------------- الرجوع والتقدّم ---------------- */
  var hist = [], hi = -1, histLock = false;
  function snapNow() { return JSON.stringify(boardOf()); }
  function pushHistory() {
    if (histLock) return;
    var s = snapNow();
    if (hi >= 0 && hist[hi] === s) return;
    hist = hist.slice(0, hi + 1);
    hist.push(s);
    if (hist.length > 40) hist.shift();
    hi = hist.length - 1;
    updateUndoBtns();
  }
  function commitHistory() {
    if (histLock) return;
    var s = snapNow();
    if (hi >= 0 && hist[hi] === s) return;
    hist = hist.slice(0, hi + 1);
    hist.push(s);
    if (hist.length > 40) hist.shift();
    hi = hist.length - 1;
    updateUndoBtns();
  }
  function updateUndoBtns() {
    var u = $('btn-undo'), r = $('btn-redo');
    if (u) u.disabled = hi <= 0;
    if (r) r.disabled = hi >= hist.length - 1;
  }
  function restoreSnap(str) {
    histLock = true;
    applyBoard(JSON.parse(str));
    ui.sel = null;
    renderFloors();
    updateSelBar();
    drawPlan();
    save();
    histLock = false;
    updateUndoBtns();
  }
  function undoStep() {
    if (hi <= 0) return;
    hi--;
    restoreSnap(hist[hi]);
    toast('رجعت خطوة لورا');
  }
  function redoStep() {
    if (hi >= hist.length - 1) return;
    hi++;
    restoreSnap(hist[hi]);
    toast('رجعت خطوة لقدام');
  }

  var snapOn = true;
  try { snapOn = localStorage.getItem('ahmod.snap') !== '0'; } catch (e) {}
  function normDeg(v) { var d = ((Number(v) || 0) % 360 + 360) % 360; return Math.round(d * 10) / 10; }

  /* ---------------- المشاريع والحد المجاني ---------------- */
  var PROJ_KEY = 'ahmod.projects.v1';
  var META_KEY = 'ahmod.meta.v1';

  function readJSON(k, d) {
    try { var r = localStorage.getItem(k); return r ? JSON.parse(r) : d; } catch (e) { return d; }
  }
  function writeJSON(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  function projStore() {
    var s = readJSON(PROJ_KEY, null);
    if (!s || typeof s !== 'object' || !Array.isArray(s.list)) s = { list: [], activeId: null };
    return s;
  }
  function writeProj(s) { writeJSON(PROJ_KEY, s); }
  function metaStore() {
    var m = readJSON(META_KEY, null);
    if (!m || typeof m !== 'object') m = { used: 0, plan: 'free' };
    if (typeof m.used !== 'number' || m.used < 0) m.used = 0;
    if (m.plan !== 'pro') m.plan = 'free';
    return m;
  }
  function writeMeta(m) { writeJSON(META_KEY, m); }
  function isPro() { return metaStore().plan === 'pro'; }

  function boardOf() {
    return { floors: state.floors, active: state.active, project: state.project, client: state.client || '', designer: state.designer || '' };
  }
  function blankBoard() {
    return { floors: [{ id: uid('f'), name: FLOOR_NAMES[0], rooms: [], walls: [], openings: [], columns: [] }], active: 0, project: '' };
  }
  function applyBoard(b) {
    state.floors = (b && Array.isArray(b.floors) && b.floors.length) ? b.floors : blankBoard().floors;
    state.floors.forEach(function (f, i) {
      if (!f || typeof f !== 'object') f = state.floors[i] = {};
      if (!Array.isArray(f.rooms)) f.rooms = [];
      if (!Array.isArray(f.walls)) f.walls = [];
      if (!Array.isArray(f.openings)) f.openings = [];
      if (!Array.isArray(f.columns)) f.columns = [];
      if (!f.id) f.id = uid('f');
      if (!f.name) f.name = FLOOR_NAMES[i] || ('دور ' + (i + 1));
    });
    state.active = (b && typeof b.active === 'number' && b.active >= 0 && b.active < state.floors.length) ? b.active : 0;
    state.project = (b && typeof b.project === 'string') ? b.project : '';
    state.client = (b && typeof b.client === 'string') ? b.client : '';
    state.designer = (b && typeof b.designer === 'string') ? b.designer : '';
    state.rooms = state.floors[state.active].rooms;
  }
  function activeProject() {
    var s = projStore();
    for (var i = 0; i < s.list.length; i++) if (s.list[i].id === s.activeId) return s.list[i];
    return null;
  }
  function syncProject() {
    var s = projStore();
    if (!s.activeId) return;
    var p = null;
    for (var i = 0; i < s.list.length; i++) if (s.list[i].id === s.activeId) p = s.list[i];
    if (!p) return;
    p.board = boardOf();
    if (state.project) p.name = state.project;
    p.savedAt = Date.now();
    writeProj(s);
    cloudPush();
  }
  function bootProjects() {
    var s = projStore(), m = metaStore();
    if (!s.list.length) {
      var p = { id: uid('p'), name: state.project || 'مشروع 1', board: boardOf(), created: Date.now(), savedAt: Date.now() };
      s.list.push(p);
      s.activeId = p.id;
      writeProj(s);
      if (!m.used) { m.used = 1; writeMeta(m); }
      return;
    }
    var act = null;
    for (var i = 0; i < s.list.length; i++) if (s.list[i].id === s.activeId) act = s.list[i];
    if (!act) { act = s.list[0]; s.activeId = act.id; writeProj(s); }
    if (act && act.board) applyBoard(act.board);
    if (!m.used) { m.used = Math.max(1, s.list.length); writeMeta(m); }
  }

  function projStats(b) {
    var rooms = 0, items = 0;
    ((b && b.floors) || []).forEach(function (f) {
      (f.rooms || []).forEach(function (r) { rooms++; items += (r.items || []).length; });
    });
    return { rooms: rooms, items: items, floors: ((b && b.floors) || []).length };
  }
  function projDate(ts) {
    if (!ts) return '';
    try {
      return new Date(ts).toLocaleDateString('ar-EG', { day: 'numeric', month: 'short' });
    } catch (e) { return ''; }
  }

  function openProjects() {
    syncProject();
    renderProjects();
    $('projects-backdrop').hidden = false;
    $('projects-sheet').hidden = false;
  }
  function closeProjects() {
    $('projects-backdrop').hidden = true;
    $('projects-sheet').hidden = true;
  }
  function renderProjects() {
    var s = projStore();
    var note = $('plan-note');
    note.innerHTML = '';
    var nb = document.createElement('b');
    if (acctPro()) {
      nb.textContent = 'اشتراك مفتوح — التوليد التلقائي و PDF نضيف';
      note.appendChild(nb);
    } else {
      nb.textContent = 'الرسم بإيدك مجاني وبلا حد — الـ PDF مع الاشتراك';
      note.appendChild(nb);
      var sp = document.createElement('span');
      sp.textContent = ' · التوليد التلقائي مع الاشتراك';
      note.appendChild(sp);
    }
    var box = $('proj-list');
    box.innerHTML = '';
    if (!s.list.length) {
      var em = document.createElement('div');
      em.className = 'lib-empty';
      em.textContent = 'مفيش مشاريع مفتوحة. اضغط «+ مشروع جديد» لو ليك عندك مساحة.';
      box.appendChild(em);
    }
    s.list.forEach(function (p) {
      var st = projStats(p.board);
      var row = document.createElement('div');
      row.className = 'proj-row' + (p.id === s.activeId ? ' on' : '');
      var main = document.createElement('button');
      main.type = 'button';
      main.className = 'proj-main';
      var nm = document.createElement('span');
      nm.className = 'proj-name';
      nm.textContent = p.name || 'مشروع';
      var mt = document.createElement('span');
      mt.className = 'proj-meta';
      mt.textContent = st.rooms + ' أوضة · ' + st.items + ' قطعة · ' + st.floors + ' دور · ' + projDate(p.savedAt);
      main.appendChild(nm);
      main.appendChild(mt);
      main.addEventListener('click', function () { openProject(p.id); });
      var del = document.createElement('button');
      del.type = 'button';
      del.className = 'proj-del';
      del.setAttribute('aria-label', 'حذف المشروع');
      del.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h16M9 7V5h6v2M6 7l1 13h10l1-13M10 11v6M14 11v6"/></svg>';
      del.addEventListener('click', function (e) {
        e.stopPropagation();
        deleteProject(p.id);
      });
      row.appendChild(main);
      row.appendChild(del);
      box.appendChild(row);
    });
    var acc = $('acct-line');
    if (acc) {
      acc.innerHTML = '';
      if (acct.on) {
        var t1 = document.createElement('span');
        t1.className = 'acct-on';
        t1.textContent = 'حسابك: ' + acct.email;
        var lo = document.createElement('button');
        lo.type = 'button';
        lo.className = 'chip';
        lo.textContent = 'خروج';
        lo.addEventListener('click', doSignOut);
        acc.appendChild(t1);
        acc.appendChild(lo);
      } else if (cloudReady()) {
        var li = document.createElement('button');
        li.type = 'button';
        li.className = 'chip';
        li.textContent = 'سجّل دخول عشان مشاريعك تتحفظ على النت';
        li.addEventListener('click', function () { closeProjects(); openLogin(); });
        acc.appendChild(li);
      }
    }
    var price = $('plan-price');
    price.textContent = acctPro()
      ? (acct.on ? 'اشتراكك مفعّل على حسابك — توليد تلقائي و PDF نضيف.' : 'الاشتراك شغال على الجهاز ده.')
      : 'الاشتراك 300 جنيه في الشهر = التوليد التلقائي و«اكتب المطلوب» و PDF نضيف جاهز للطباعة.';
  }

  function newProject() {
    var m = metaStore();
    syncProject();
    var nextNo = Math.max(1, Math.max(m.used || 0, projStore().list.length) + 1);
    m.used = nextNo;
    writeMeta(m);
    var s = projStore();
    var p = { id: uid('p'), name: 'مشروع ' + nextNo, board: blankBoard(), created: Date.now(), savedAt: Date.now() };
    s.list.push(p);
    s.activeId = p.id;
    writeProj(s);
    applyBoard(p.board);
    state.project = p.name;
    ui.sel = null;
    fitView();
    $('project-name').value = p.name;
    closeProjects();
    updateSelBar();
    renderFloors();
    drawPlan();
    saveNow();
    toast('مشروع جديد · ' + nextNo);
  }
  function openProject(id) {
    if (id === projStore().activeId) { closeProjects(); return; }
    syncProject();
    var s = projStore(), p = null;
    for (var i = 0; i < s.list.length; i++) if (s.list[i].id === id) p = s.list[i];
    if (!p) return;
    s.activeId = p.id;
    writeProj(s);
    applyBoard(p.board);
    ui.sel = null;
    fitView();
    $('project-name').value = state.project || '';
    closeProjects();
    updateSelBar();
    renderFloors();
    drawPlan();
    saveNow();
    toast('فتحت ' + (p.name || 'المشروع'));
  }
  function deleteProject(id) {
    var s = projStore(), idx = -1;
    for (var i = 0; i < s.list.length; i++) if (s.list[i].id === id) idx = i;
    if (idx < 0) return;
    var wasActive = (s.activeId === id);
    var nm = s.list[idx].name || 'المشروع';
    s.list.splice(idx, 1);
    cloudDelete(id);
    if (wasActive) {
      s.activeId = s.list.length ? s.list[0].id : null;
      writeProj(s);
      applyBoard(s.list.length ? s.list[0].board : null);
      ui.sel = null;
      fitView();
      $('project-name').value = state.project || '';
      updateSelBar();
      renderFloors();
      drawPlan();
      saveNow();
    } else {
      writeProj(s);
    }
    renderProjects();
    toast('اتمسح: ' + nm);
  }


  /* ---------------- تحويل مخطط لصورة ---------------- */
  var bp = { cells: null, bbox: null, img: null, rooms: [] };

  function openBp() {
    closeGen();
    $('bp-backdrop').hidden = false;
    $('bp-sheet').hidden = false;
    bpReset();
  }
  function closeBp() { $('bp-backdrop').hidden = true; $('bp-sheet').hidden = true; }
  function bpReset() {
    bp = { cells: null, bbox: null, img: null, rooms: [] };
    var pv = $('bp-preview');
    pv.hidden = true;
    $('bp-notes').innerHTML = '';
    $('bp-run').disabled = true;
    $('bp-file').value = '';
  }
  function bpNote(text, cls) {
    var p = document.createElement('p');
    p.className = 'bp-res' + (cls ? ' ' + cls : '');
    p.textContent = text;
    $('bp-notes').appendChild(p);
  }
  function bpPrep() {
    bp.rooms = [];
    bp.cells = null;
    bp.bbox = null;
    bp.img = null;
    $('bp-preview').hidden = true;
    $('bp-notes').innerHTML = '';
    $('bp-run').disabled = true;
  }
  var PDFJS_URL = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js';
  var PDFJS_WORKER = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';
  function loadScriptOnce(url, cb) {
    if (window.pdfjsLib) { cb(null); return; }
    var sc = document.createElement('script');
    sc.src = url;
    sc.onload = function () { cb(null); };
    sc.onerror = function () { cb(new Error('load')); };
    document.head.appendChild(sc);
  }
  function bpLoadPdf(file) {
    bpPrep();
    bpNote('بقرأ الـPDF…');
    loadScriptOnce(PDFJS_URL, function (err) {
      if (err || !window.pdfjsLib) {
        bpNote('مقدرتش أحمّل قارئ الـPDF (يمكن مفيش إنترنت). خد سكرين شوت للمخطط وارفعه كصورة.', 'bad');
        return;
      }
      try {
        window.pdfjsLib.GlobalWorkerOptions.workerSrc = PDFJS_WORKER;
      } catch (e0) {}
      var fr = new FileReader();
      fr.onload = function () {
        var task = window.pdfjsLib.getDocument({ data: new Uint8Array(fr.result) });
        task.promise.then(function (pdf) {
          $('bp-notes').innerHTML = '';
          if (pdf.numPages > 1) bpNote('الملف فيه ' + pdf.numPages + ' صفحات — بقرأ الصفحة الأولى. لو المخطط في صفحة تانية، صدّرها لوحدها وارفعها.');
          return pdf.getPage(1).then(function (page) {
            var vp = page.getViewport({ scale: 2.2 });
            var cv = document.createElement('canvas');
            cv.width = Math.round(vp.width);
            cv.height = Math.round(vp.height);
            var g2 = cv.getContext('2d');
            g2.fillStyle = '#fff';
            g2.fillRect(0, 0, cv.width, cv.height);
            return page.render({ canvasContext: g2, viewport: vp }).promise.then(function () { return cv; });
          });
        }).then(function (cv) {
          bpAnalyze(cv);
        }).catch(function (e2) {
          bpNote('مقدرتش أفتح الـPDF ده. جرّبه مصدّر كصورة أو سكرين شوت.', 'bad');
        });
      };
      fr.readAsArrayBuffer(file);
    });
  }
  function bpLoadFile(file) {
    if (!file) return;
    var isPdf = /pdf/i.test(file.type || '') || /\.pdf$/i.test(file.name || '');
    if (isPdf) { bpLoadPdf(file); return; }
    if (!/^image\//.test(file.type)) {
      bpPrep();
      bpNote('الملف ده مش صورة ولا PDF. ارفع صورة (PNG/JPG) أو ملف PDF.', 'bad');
      return;
    }
    bpPrep();
    var fr = new FileReader();
    fr.onload = function () {
      var img = new Image();
      img.onload = function () { bpAnalyze(img); };
      img.onerror = function () { bpNote('مقدرتش أفتح الصورة.', 'bad'); };
      img.src = fr.result;
    };
    fr.readAsDataURL(file);
  }
  function wallsFrom(scores, offset) {
    var mx = 0, q;
    for (q = 0; q < scores.length; q++) if (scores[q] > mx) mx = scores[q];
    if (mx < .28) return [];
    var thr = Math.max(.3, Math.min(.45, mx * .6));
    return pickWalls(scores, offset, thr, 3);
  }
  function pickWalls(scores, offset, thr, minRun) {
    var out = [], run = null;
    function flush() {
      if (run && (run.b - run.a + 1) >= (minRun || 2)) out.push(Math.round(offset + (run.a + run.b) / 2));
      run = null;
    }
    for (var i = 0; i < scores.length; i++) {
      if (scores[i] >= thr) {
        if (!run) run = { a: i, b: i };
        else run.b = i;
      } else flush();
    }
    flush();
    return out;
  }
  function bpAnalyze(img) {
    var olds = $('bp-notes').querySelectorAll('.bp-res');
    for (var oi = 0; oi < olds.length; oi++) olds[oi].remove();
    var maxSide = 1400;
    var k = Math.min(1, maxSide / Math.max(img.width, img.height));
    var W = Math.max(20, Math.round(img.width * k)), H = Math.max(20, Math.round(img.height * k));
    var cv = document.createElement('canvas');
    cv.width = W; cv.height = H;
    var g = cv.getContext('2d');
    g.fillStyle = '#fff'; g.fillRect(0, 0, W, H);
    g.drawImage(img, 0, 0, W, H);
    var data = g.getImageData(0, 0, W, H).data;
    var dark = new Uint8Array(W * H);
    var minX = W, minY = H, maxX = -1, maxY = -1, count = 0;
    for (var y = 0; y < H; y++) {
      for (var x = 0; x < W; x++) {
        var i = (y * W + x) * 4;
        var lum = data[i] * .299 + data[i + 1] * .587 + data[i + 2] * .114;
        if (lum < 150) {
          dark[y * W + x] = 1; count++;
          if (x < minX) minX = x;
          if (x > maxX) maxX = x;
          if (y < minY) minY = y;
          if (y > maxY) maxY = y;
        }
      }
    }
    // تخنين بسيط للخطوط الرفيعة (مهم لمخططات الـPDF)
    var dk2 = new Uint8Array(W * H);
    for (var dy2 = 0; dy2 < H; dy2++) {
      for (var dx2 = 0; dx2 < W; dx2++) {
        var ii = dy2 * W + dx2;
        if (dark[ii]) { dk2[ii] = 1; continue; }
        if ((dx2 > 0 && dark[ii - 1]) || (dx2 < W - 1 && dark[ii + 1]) ||
            (dy2 > 0 && dark[ii - W]) || (dy2 < H - 1 && dark[ii + W])) dk2[ii] = 1;
      }
    }
    dark = dk2;
    if (count < W * H * .004 || maxX - minX < 40 || maxY - minY < 40) {
      bpNote('مش لاقي رسم واضح في الصورة. جرّب صورة أوضح، أو مخطط أبيض وأسود من غير خلفية.', 'bad');
      return;
    }
    // أكبر تجمع متصل من الخطوط الغامقة = رسم المخطط (بيشيل العناوين والهوامش)
    var seen = new Uint8Array(W * H);
    var bestBox = null, bestSize = 0;
    var stack = [];
    for (var sy = minY; sy <= maxY; sy++) {
      for (var sx = minX; sx <= maxX; sx++) {
        var sidx = sy * W + sx;
        if (!dark[sidx] || seen[sidx]) continue;
        seen[sidx] = 1;
        stack.length = 0;
        stack.push(sidx);
        var size = 0, bx1 = sx, by1 = sy, bx2 = sx, by2 = sy;
        while (stack.length) {
          var cur = stack.pop();
          var cx = cur % W, cy = (cur - cx) / W;
          size++;
          if (cx < bx1) bx1 = cx;
          if (cx > bx2) bx2 = cx;
          if (cy < by1) by1 = cy;
          if (cy > by2) by2 = cy;
          for (var dy = -1; dy <= 1; dy++) {
            for (var dx = -1; dx <= 1; dx++) {
              if (!dx && !dy) continue;
              var nx = cx + dx, ny = cy + dy;
              if (nx < 0 || ny < 0 || nx >= W || ny >= H) continue;
              var ni = ny * W + nx;
              if (dark[ni] && !seen[ni]) { seen[ni] = 1; stack.push(ni); }
            }
          }
        }
        var boxArea = (bx2 - bx1 + 1) * (by2 - by1 + 1);
        if (size >= 200 && boxArea > bestSize) {
          bestSize = boxArea;
          bestBox = { x1: bx1, y1: by1, x2: bx2, y2: by2 };
        }
      }
    }
    if (bestBox && (bestBox.x2 - bestBox.x1) > 60 && (bestBox.y2 - bestBox.y1) > 60) {
      minX = bestBox.x1; minY = bestBox.y1; maxX = bestBox.x2; maxY = bestBox.y2;
    }
    var bw = maxX - minX + 1, bh = maxY - minY + 1;
    var vS = [], hS = [], x2, y2, c, run, best, gap;
    // المقياس: أطول خط متصل في العمود/الصف (مش مجموع البكسلات) — عشان العفش مايتحسبش حيطة
    for (x2 = minX; x2 <= maxX; x2++) {
      run = 0; best = 0; gap = 0;
      for (y2 = minY; y2 <= maxY; y2++) {
        if (dark[y2 * W + x2]) { run++; gap = 0; if (run > best) best = run; }
        else { gap++; if (gap > 3) run = 0; }
      }
      vS.push(best / bh);
    }
    for (y2 = minY; y2 <= maxY; y2++) {
      run = 0; best = 0; gap = 0;
      for (x2 = minX; x2 <= maxX; x2++) {
        if (dark[y2 * W + x2]) { run++; gap = 0; if (run > best) best = run; }
        else { gap++; if (gap > 3) run = 0; }
      }
      hS.push(best / bw);
    }
    var vWalls = wallsFrom(vS, minX);
    var hWalls = wallsFrom(hS, minY);
    // تصحيح الحدود: المخطط نفسه هو أطول الحيطان — العناوين والهوامش بتتشال
    if (vWalls.length >= 2 && hWalls.length >= 2) {
      var nx1 = vWalls[0], nx2 = vWalls[vWalls.length - 1];
      var ny1 = hWalls[0], ny2 = hWalls[hWalls.length - 1];
      var nbw = nx2 - nx1, nbh = ny2 - ny1;
      if (nbw > 60 && nbh > 60 && nbw * nbh > .2 * bw * bh) {
        minX = nx1; maxX = nx2; minY = ny1; maxY = ny2; bw = nbw; bh = nbh;
        vS = []; hS = [];
        for (x2 = minX; x2 <= maxX; x2++) {
          run = 0; best = 0; gap = 0;
          for (y2 = minY; y2 <= maxY; y2++) {
            if (dark[y2 * W + x2]) { run++; gap = 0; if (run > best) best = run; }
            else { gap++; if (gap > 3) run = 0; }
          }
          vS.push(best / bh);
        }
        for (y2 = minY; y2 <= maxY; y2++) {
          run = 0; best = 0; gap = 0;
          for (x2 = minX; x2 <= maxX; x2++) {
            if (dark[y2 * W + x2]) { run++; gap = 0; if (run > best) best = run; }
            else { gap++; if (gap > 3) run = 0; }
          }
          hS.push(best / bw);
        }
        vWalls = wallsFrom(vS, minX);
        hWalls = wallsFrom(hS, minY);
      }
    }
    var xs = [minX].concat(vWalls).concat([maxX]);
    var ys = [minY].concat(hWalls).concat([maxY]);
    xs = xs.filter(function (v, i, a) { return i === 0 || v - a[i - 1] > 12; });
    ys = ys.filter(function (v, i, a) { return i === 0 || v - a[i - 1] > 12; });
    var cells = [];
    for (var a = 0; a < ys.length - 1; a++) {
      for (var b2 = 0; b2 < xs.length - 1; b2++) {
        var cw = xs[b2 + 1] - xs[b2], chh = ys[a + 1] - ys[a];
        if (cw < 22 || chh < 22) continue;
        var dk = 0, tot = 0;
        for (var yy = ys[a] + 2; yy < ys[a + 1] - 1; yy += 2) {
          for (var xx = xs[b2] + 2; xx < xs[b2 + 1] - 1; xx += 2) { tot++; dk += dark[yy * W + xx]; }
        }
        var ratio = tot ? dk / tot : 1;
        if (ratio > .55) continue;
        cells.push({ x: xs[b2], y: ys[a], w: cw, h: chh, ratio: ratio });
      }
    }
    // دمج الخلايا اللي الحد المشترك بينها فاضي (حيطة ناقصة/جزئية)
    var par = cells.map(function (c2, i) { return i; });
    function find(i) { while (par[i] !== i) { par[i] = par[par[i]]; i = par[i]; } return i; }
    function uni(i, j) { var a = find(i), b3 = find(j); if (a !== b3) par[a] = b3; }
    function edgeDark(c1, c2, vertical) {
      var d = 0, n = 0, i2;
      if (vertical) {
        var xx = c1.x + c1.w;
        for (i2 = Math.max(c1.y, c2.y); i2 < Math.min(c1.y + c1.h, c2.y + c2.h); i2++) {
          n++;
          d += (dark[i2 * W + xx] || dark[i2 * W + xx + 1] || dark[i2 * W + xx - 1] || dark[i2 * W + xx + 2] || dark[i2 * W + xx - 2] || 0);
        }
      } else {
        var yy = c1.y + c1.h;
        for (i2 = Math.max(c1.x, c2.x); i2 < Math.min(c1.x + c1.w, c2.x + c2.w); i2++) {
          n++;
          d += (dark[yy * W + i2] || dark[(yy + 1) * W + i2] || dark[(yy - 1) * W + i2] || dark[(yy + 2) * W + i2] || dark[(yy - 2) * W + i2] || 0);
        }
      }
      return n ? d / n : 1;
    }
    for (var i3 = 0; i3 < cells.length; i3++) {
      for (var j3 = i3 + 1; j3 < cells.length; j3++) {
        var A = cells[i3], B3 = cells[j3];
        if (Math.abs((A.x + A.w) - B3.x) <= 1 && Math.min(A.y + A.h, B3.y + B3.h) - Math.max(A.y, B3.y) > 10) {
          if (edgeDark(A, B3, true) < .35) uni(i3, j3);
        } else if (Math.abs((B3.x + B3.w) - A.x) <= 1 && Math.min(A.y + A.h, B3.y + B3.h) - Math.max(A.y, B3.y) > 10) {
          if (edgeDark(B3, A, true) < .35) uni(i3, j3);
        } else if (Math.abs((A.y + A.h) - B3.y) <= 1 && Math.min(A.x + A.w, B3.x + B3.w) - Math.max(A.x, B3.x) > 10) {
          if (edgeDark(A, B3, false) < .35) uni(i3, j3);
        } else if (Math.abs((B3.y + B3.h) - A.y) <= 1 && Math.min(A.x + A.w, B3.x + B3.w) - Math.max(A.x, B3.x) > 10) {
          if (edgeDark(B3, A, false) < .35) uni(i3, j3);
        }
      }
    }
    var groups = {};
    cells.forEach(function (c2, i4) {
      var rt = find(i4);
      if (!groups[rt]) groups[rt] = { x1: c2.x, y1: c2.y, x2: c2.x + c2.w, y2: c2.y + c2.h };
      var gg = groups[rt];
      if (c2.x < gg.x1) gg.x1 = c2.x;
      if (c2.y < gg.y1) gg.y1 = c2.y;
      if (c2.x + c2.w > gg.x2) gg.x2 = c2.x + c2.w;
      if (c2.y + c2.h > gg.y2) gg.y2 = c2.y + c2.h;
    });
    var merged = Object.keys(groups).map(function (k2) {
      var gg = groups[k2];
      return { x: gg.x1, y: gg.y1, w: gg.x2 - gg.x1, h: gg.y2 - gg.y1 };
    }).filter(function (c2) { return c2.w >= 22 && c2.h >= 22; });
    cells = merged;
    bp.img = cv;
    bp.bbox = { x: minX, y: minY, w: bw, h: bh };
    bp.cells = cells;
    bpDrawPreview(vWalls, hWalls);
    bpBuildRooms();
    if (!cells.length) {
      bpNote('مقدرتش ألاقي حيطان واضحة في الصورة. جرّب صورة أوضح أو سكرين شوت للمخطط.', 'bad');
    } else if (cells.length === 1) {
      bpNote('لقيت مساحة واحدة بس ومقدرتش أفصل الأوض — يمكن الحيطة الداخلية رفيعة جدًا أو الرسم مقطوع.', 'bad');
      bpNote('التحويل هيعمل أوضة واحدة كبيرة. الأحسن: صورة أوضح، أو ارفع صفحة المخطط لوحدها من غير عنوان ولا هوامش.', 'bad');
    } else {
      bpNote('لقيت ' + cells.length + ' أوضة و' + (vWalls.length + hWalls.length) + ' حيطة داخلية في الرسم.', 'good');
    }
    bpNote('الأبواب والشبابيك مش بتتقري من الصورة — البرنامج بيحسبها أوتوماتيك بعد التحويل.');
    bpNote('المقاسات المكتوبة على المخطط مش بتتقري. العرض الكلي اللي كتبته فوق هو اللي بيحدد مقاس كل أوضة.');
  }
  function bpDrawPreview(vWalls, hWalls) {
    var pv = $('bp-preview');
    var src = bp.img;
    var maxW = Math.min(680, (window.innerWidth - 56) * 2);
    var sc = maxW / src.width;
    pv.width = Math.round(src.width * sc);
    pv.height = Math.round(src.height * sc);
    var g = pv.getContext('2d');
    g.fillStyle = '#fff'; g.fillRect(0, 0, pv.width, pv.height);
    g.drawImage(src, 0, 0, pv.width, pv.height);
    g.strokeStyle = 'rgba(31,111,74,.85)';
    g.lineWidth = 2;
    (vWalls || []).forEach(function (x) {
      g.beginPath(); g.moveTo(x * sc, bp.bbox.y * sc); g.lineTo(x * sc, (bp.bbox.y + bp.bbox.h) * sc); g.stroke();
    });
    (hWalls || []).forEach(function (y) {
      g.beginPath(); g.moveTo(bp.bbox.x * sc, y * sc); g.lineTo((bp.bbox.x + bp.bbox.w) * sc, y * sc); g.stroke();
    });
    g.strokeStyle = 'rgba(200,120,40,.9)';
    g.lineWidth = 1.5;
    (bp.cells || []).forEach(function (c2) {
      g.strokeRect(c2.x * sc + 1, c2.y * sc + 1, c2.w * sc - 2, c2.h * sc - 2);
    });
    pv.hidden = false;
  }
  function bpBuildRooms() {
    var cells = bp.cells || [];
    var totalM = parseFloat($('bp-width').value);
    if (!isFinite(totalM) || totalM < 2 || totalM > 40) totalM = 10;
    var pxPerCm = bp.bbox.w / (totalM * 100);
    bp.rooms = cells.map(function (c2, i) {
      return {
        id: uid('r'),
        name: 'أوضة ' + (i + 1),
        kind: '',
        x: Math.round((c2.x - bp.bbox.x) / pxPerCm),
        y: Math.round((c2.y - bp.bbox.y) / pxPerCm),
        w: Math.round(c2.w / pxPerCm),
        h: Math.round(c2.h / pxPerCm),
        items: []
      };
    });
    $('bp-run').disabled = !bp.rooms.length;
    if (bp.rooms.length) {
      var area = 0;
      bp.rooms.forEach(function (r) { area += r.w * r.h; });
      var ex = $('bp-notes').querySelector('.bp-area');
      if (!ex) { ex = document.createElement('p'); ex.className = 'bp-area'; $('bp-notes').appendChild(ex); }
      ex.textContent = 'المساحة التقريبية: ' + fmt(area / 10000) + ' م² (' + fmt(totalM) + ' م عرض). عدّل العرض فوق لو المقاس مختلف.';
    }
  }
  function bpCreate() {
    pushHistory();
    if (!bp.rooms.length) return;
    var m = metaStore();
    syncProject();
    var nextNo2 = Math.max(1, Math.max(m.used || 0, projStore().list.length) + 1);
    m.used = nextNo2;
    writeMeta(m);
    bp.rooms.forEach(function (r) { if (r.auto == null) r.auto = true; });
    var s = projStore();
    var p = {
      id: uid('p'), name: 'مخطط مرفوع ' + nextNo2,
      board: { floors: [{ id: uid('f'), name: FLOOR_NAMES[0], rooms: bp.rooms }], active: 0, project: 'مخطط مرفوع ' + nextNo2 },
      created: Date.now(), savedAt: Date.now()
    };
    s.list.push(p);
    s.activeId = p.id;
    writeProj(s);
    applyBoard(p.board);
    state.project = p.name;
    $('project-name').value = p.name;
    ui.sel = null;
    fitView();
    closeBp();
    updateSelBar();
    renderFloors();
    drawPlan();
    saveNow();
    toast('المخطط اتحول: ' + bp.rooms.length + ' أوضة');
  }

  /* ---------------- الحساب على النت ---------------- */
  var acct = { on: false, email: '', used: 0, plan: 'free', admin: false };

  function cloudReady() { return !!(window.Cloud && window.Cloud.enabled && window.Cloud.enabled()); }
  function acctUsed() { return acct.on ? acct.used : metaStore().used; }
  function acctPro() { return acct.on ? (acct.plan === 'pro' || acct.plan === 'paid') : (metaStore().plan === 'pro'); }

  var googleOn = null;
  function updateAcctBtn() {
    var b = $('btn-account');
    if (!b) return;
    b.textContent = acct.on ? 'حسابي' : 'تسجيل الدخول';
    b.classList.toggle('on', !!acct.on);
  }
  function openAccount() {
    var e = $('acct-email-line'), p = $('acct-plan-line');
    if (e) e.textContent = acct.email || '';
    if (p) {
      p.textContent = acctPro()
        ? (acct.on ? 'اشتراكك مفعّل على حسابك.' : 'الاشتراك شغال على الجهاز ده.')
        : 'الاشتراك مش مفعّل — الخطة المجانية.';
    }
    $('account-backdrop').hidden = false;
    $('account-sheet').hidden = false;
  }
  function closeAccount() {
    $('account-backdrop').hidden = true;
    $('account-sheet').hidden = true;
  }
  function openLogin() {
    if (!cloudReady()) { toast('الحساب مش متفعل على النسخة دي'); return; }
    $('auth-error').hidden = true;
    $('login-backdrop').hidden = false;
    $('login-sheet').hidden = false;
    checkGoogle();
  }
  /* بنسأل Supabase مرة واحدة لو مزوّد جوجل مفعّل، ونظبط الزرار على كده */
  function checkGoogle() {
    var btn = $('btn-auth-google'), note = $('auth-google-note');
    if (!btn || !cloudReady()) return;
    if (googleOn === null) {
      btn.disabled = true;
      window.Cloud.providerOn('google').then(function (on) {
        googleOn = !!on;
        applyGoogleState();
      }).catch(function () { googleOn = false; applyGoogleState(); });
    } else {
      applyGoogleState();
    }
  }
  function applyGoogleState() {
    var btn = $('btn-auth-google'), note = $('auth-google-note');
    if (!btn) return;
    btn.disabled = !googleOn;
    if (note) note.hidden = !!googleOn;
  }
  function doGoogle() {
    if (!cloudReady()) return;
    $('auth-error').hidden = true;
    var btn = $('btn-auth-google');
    if (btn) btn.disabled = true;
    window.Cloud.signInWithGoogle().catch(function (e) {
      if (btn) btn.disabled = false;
      authErr('الدخول بجوجل مش متاح دلوقتي — جرّب الإيميل تحت');
    });
  }
  function closeLogin() {
    $('login-backdrop').hidden = true;
    $('login-sheet').hidden = true;
  }
  function authErr(msg) {
    var e = $('auth-error');
    e.textContent = msg;
    e.hidden = false;
  }
  function doAuth(mode) {
    var email = ($('auth-email').value || '').trim();
    var pass = $('auth-pass').value || '';
    if (!email || email.indexOf('@') < 1) { authErr('اكتب إيميل صح'); return; }
    if (pass.length < 6) { authErr('الباسورد لازم 6 حروف على الأقل'); return; }
    $('auth-error').hidden = true;
    var fn = (mode === 'up') ? window.Cloud.signUp : window.Cloud.signIn;
    fn(email, pass).then(function (u) {
      if (!u) { authErr('مش عارف أدخّلك. لو الحساب جديد، فعّل الإيميل الأول وبعدين سجّل دخول.'); return; }
      acct.on = true;
      acct.email = u.email || email;
      return window.Cloud.ensureProfile().then(function (pr) {
        acct.used = (pr && typeof pr.used === 'number') ? pr.used : 0;
        acct.plan = (pr && pr.plan) || 'free';
        acct.admin = !!(pr && pr.admin);
        updateAcctBtn();
        return cloudPull();
      }).then(function () {
        closeLogin();
        renderProjects();
        toast('أهلاً ' + acct.email);
      });
    }).catch(function (e) {
      authErr(authMsg(e));
    });
  }
  function authMsg(e) {
    var m = (e && (e.message || e.error_description || e.msg)) || '';
    if (/Invalid login/i.test(m)) return 'الإيميل أو الباسورد غلط';
    if (/already registered/i.test(m)) return 'الإيميل ده متسجل قبل كده — سجّل دخول';
    if (/Email not confirmed/i.test(m)) return 'لازم تفعّل الإيميل من الرسالة الأول';
    if (/Failed to fetch|NetworkError/i.test(m)) return 'مفيش اتصال بالسيرفر';
    return m || 'حصلت مشكلة، جرّب تاني';
  }
  /* تحميل مشاريع الحساب لمكانها المحلي */
  function cloudPull() {
    return window.Cloud.listProjects().then(function (rows) {
      var s = projStore();
      if (!rows.length) {
        // أول مرة: ارفع المشروع اللي على الجهاز واعتبره أول مشروع على الحساب
        var cur = activeProject() || (s.list[0] || null);
        if (cur) {
          return window.Cloud.saveProject(cur).then(function (res) {
            if (res && typeof res.used === 'number') acct.used = res.used;
          });
        }
        return;
      }
      s.list = rows.map(function (r) {
        return { id: r.id, name: r.name || 'مشروع', board: r.board, savedAt: Date.parse(r.updated_at) || Date.now() };
      });
      if (!s.list.some(function (p) { return p.id === s.activeId; })) s.activeId = s.list[0].id;
      writeProj(s);
      var act = null;
      s.list.forEach(function (p) { if (p.id === s.activeId) act = p; });
      if (act && act.board) applyBoard(act.board);
      $('project-name').value = state.project || '';
      renderFloors();
      if (state.rooms.length) fitView();
      drawPlan();
    }).catch(function () {});
  }
  var cloudTimer = null;
  function cloudPush() {
    if (!acct.on || !window.Cloud) return;
    clearTimeout(cloudTimer);
    cloudTimer = setTimeout(function () { cloudFlush(); }, 600);
  }
  function cloudFlush() {
    if (!acct.on || !window.Cloud) return;
    clearTimeout(cloudTimer);
    try {
      syncProject();
      var p = activeProject();
      if (p) window.Cloud.saveProject(p).then(function (res) {
        if (res && res.ok === false && res.reason === 'limit') {
          toast('وصلت لحد المشاريع في الخطة المجانية — كلّمنا على واتساب للاشتراك');
        }
      });
    } catch (e) {}
  }
  function cloudDelete(id) {
    if (!acct.on || !window.Cloud) return;
    try { window.Cloud.deleteProject(id); } catch (e) {}
  }
  function doSignOut() {
    if (!window.Cloud) return;
    window.Cloud.signOut().then(function () {
      acct.on = false;
      acct.email = '';
      acct.used = 0;
      acct.admin = false;
      updateAcctBtn();
      renderProjects();
      toast('خرجت من الحساب — الشغل بقى على الجهاز');
    }).catch(function () {});
  }
  /* ---------------- لينك الشير ---------------- */
  function shareBase() {
    var u = location.origin + location.pathname;
    return u.replace(/[^/]*$/, '');
  }
  function openShare() {
    if (!cloudReady()) { toast('الشير محتاج نت — جرّب تاني'); return; }
    if (!state.rooms.length) { toast('ضيف أوضة الأول'); return; }
    var btn = $('btn-share');
    if (btn) btn.disabled = true;
    syncProject();
    window.Cloud.init().then(function () {
      return window.Cloud.createShare(boardOf(), state.project || 'مخطط شقة');
    }).then(function (r) {
      if (btn) btn.disabled = false;
      if (!r || !r.ok) { toast('مش عارف أعمل اللينك — جرّب تاني'); return; }
      var url = shareBase() + '?view=' + r.slug;
      $('share-link').value = url;
      $('share-backdrop').hidden = false;
      $('share-dialog').hidden = false;
      copyText(url, 'اللينك اتنسخ');
    }).catch(function () {
      if (btn) btn.disabled = false;
      toast('مش عارف أعمل اللينك — جرّب تاني');
    });
  }
  function enterViewMode(slug) {
    document.body.classList.add('view-mode');
    ui.mode = 'none';
    $('view-bar').hidden = false;
    window.Cloud.init().then(function () {
      return window.Cloud.getShare(slug);
    }).then(function (d) {
      if (!d || !d.ok) {
        $('view-name').textContent = 'اللينك مش موجود';
        $('view-err').hidden = false;
        return;
      }
      var b = d.board || {};
      applyBoard({
        floors: (b.floors && b.floors.length) ? b.floors : [{ id: uid('f'), name: 'الدور الأرضي', rooms: [], walls: [], openings: [], columns: [] }],
        active: (typeof b.active === 'number') ? b.active : 0,
        project: d.project || b.project || ''
      });
      state.project = d.project || b.project || '';
      $('view-name').textContent = state.project || 'مخطط شقة';
      $('view-open').setAttribute('href', shareBase() + '?copy=' + slug);
      $('view-make').setAttribute('href', shareBase());
      resizeCanvas();
      fitView();
      drawPlan();
    }).catch(function () {
      $('view-name').textContent = 'مش عارف أفتح اللينك';
      $('view-err').hidden = false;
    });
  }
  function importShared(slug) {
    window.Cloud.init().then(function () {
      return window.Cloud.getShare(slug);
    }).then(function (d) {
      if (!d || !d.ok) return;
      var b = d.board || {};
      if (!b.floors || !b.floors.length) return;
      var s = projStore();
      var np = { id: uid('p'), name: (d.project || 'مخطط مشترك') + '', board: { floors: b.floors, active: 0, project: d.project || '' }, created: Date.now(), savedAt: Date.now() };
      s.list.push(np); s.activeId = np.id;
      writeProj(s);
      applyBoard(np.board);
      $('project-name').value = state.project || '';
      renderFloors(); resizeCanvas(); drawPlan();
      toast('النسخة اتفتحت عندك — عدّل براحتك');
    }).catch(function () {});
  }

  /* عدّاد مجهول: معرّف عشوائي على الجهاز بس، مفيش أي بيانات شخصية */
  function deviceId() {
    try {
      var k = 'ahmod.dev', v = localStorage.getItem(k);
      if (!v || v.length < 10) {
        v = 'd' + Math.random().toString(36).slice(2, 10) + Math.random().toString(36).slice(2, 10);
        localStorage.setItem(k, v);
      }
      return v;
    } catch (e) { return ''; }
  }
  function trackVisit() {
    if (!cloudReady() || !window.Cloud.track) return;
    window.Cloud.init().then(function () { return window.Cloud.track(deviceId()); }).catch(function () {});
  }

  function bootCloud() {
    if (!cloudReady()) return;
    window.Cloud.init().then(function (ok) {
      if (!ok) return;
      var u = window.Cloud.user();
      if (!u) return;
      acct.on = true;
      acct.email = u.email || '';
      window.Cloud.ensureProfile().then(function (pr) {
        acct.used = (pr && typeof pr.used === 'number') ? pr.used : 0;
        acct.plan = (pr && pr.plan) || 'free';
        acct.admin = !!(pr && pr.admin);
        updateAcctBtn();
        return cloudPull();
      }).then(function () { renderProjects(); }).catch(function () {});
    }).catch(function () {});
  }
  /* ---------------- قايمة المزيد + التواصل ---------------- */
  var CONTACT_PHONE = '01014521807';
  var CONTACT_WA = '201014521807';
  var PAY_NUMBER = '201014521807';   // رقم التحويل (فودافون كاش / إنستاباي) — بيظهر لوحده في شاشة الاشتراك

  function openMore() {
    var ad = $('btn-admin');
    if (ad) ad.hidden = !(acct.on && acct.admin);
    var bl = $('build-line');
    if (bl) bl.textContent = 'الإصدار ' + (window.__BUILD__ || '');
    $('more-backdrop').hidden = false; $('more-sheet').hidden = false;
  }
  function closeMore() { $('more-backdrop').hidden = true; $('more-sheet').hidden = true; }
  function openContact() {
    var wa = $('btn-wa');
    if (wa) wa.href = 'https://wa.me/' + CONTACT_WA + '?text=' + encodeURIComponent('أنا بستخدم ahmod وعندي استفسار/اقتراح:');
    $('contact-backdrop').hidden = false;
    $('contact-sheet').hidden = false;
  }
  function closeContact() { $('contact-backdrop').hidden = true; $('contact-sheet').hidden = true; }
  /* ---------------- شاشة الإدارة (للأدمن بس) ---------------- */
  function fmtDate(v) {
    if (!v) return '';
    try {
      var d = new Date(v);
      if (isNaN(d.getTime())) return '';
      var p = function (n) { return (n < 10 ? '0' : '') + n; };
      return p(d.getDate()) + '/' + p(d.getMonth() + 1) + '/' + d.getFullYear();
    } catch (e) { return ''; }
  }
  function openAdmin() {
    if (!(acct.on && acct.admin)) { toast('الشاشة دي للأدمن بس'); return; }
    closeMore();
    $('admin-backdrop').hidden = false;
    $('admin-sheet').hidden = false;
    renderAdmin();
  }
  function closeAdmin() { $('admin-backdrop').hidden = true; $('admin-sheet').hidden = true; }
  function renderAdmin() {
    var box = $('admin-list');
    if (!box) return;
    box.innerHTML = '<div class="lib-empty">بيحمّل الحسابات…</div>';
    if (!window.Cloud || !window.Cloud.adminUsers) { box.innerHTML = '<div class="lib-empty">مفيش اتصال بالسيرفر.</div>'; return; }
    window.Cloud.adminUsers().then(function (r) {
      if (!r || !r.ok) {
        box.innerHTML = '<div class="lib-empty">' + ((r && r.reason === 'denied') ? 'الحساب ده مش أدمن.' : 'مش عارف أجيب الحسابات دلوقتي.') + '</div>';
        return;
      }
      var list = r.users || [];
      box.innerHTML = '';
      if (!list.length) { box.innerHTML = '<div class="lib-empty">مفيش حسابات لسه.</div>'; return; }
      list.forEach(function (u) {
        var paid = !!u.active;
        var row = document.createElement('div');
        row.className = 'admin-row ' + (paid ? 'paid' : 'free');
        var top = document.createElement('div');
        top.className = 'admin-mail';
        top.textContent = u.email || u.id;
        var meta = document.createElement('div');
        meta.className = 'admin-meta';
        var badge = document.createElement('span');
        badge.className = 'admin-badge ' + (paid ? 'paid' : 'free');
        badge.textContent = paid ? 'مدفوع' : 'مجاني';
        var rest = document.createElement('span');
        rest.textContent = (u.expires_at ? ' · لحد ' + fmtDate(u.expires_at) : '') + ' · ' + (u.used || 0) + ' استخدام';
        meta.appendChild(badge);
        meta.appendChild(rest);
        var acts = document.createElement('div');
        acts.className = 'admin-acts';
        var b1 = document.createElement('button');
        b1.type = 'button';
        b1.className = 'chip';
        b1.textContent = 'مدفوع ٣٠ يوم';
        b1.addEventListener('click', function () { setPlan(u, 30, b1); });
        var b2 = document.createElement('button');
        b2.type = 'button';
        b2.className = 'chip';
        b2.textContent = 'مجاني';
        b2.addEventListener('click', function () { setPlan(u, 0, b2); });
        acts.appendChild(b1);
        acts.appendChild(b2);
        row.appendChild(top);
        row.appendChild(meta);
        row.appendChild(acts);
        box.appendChild(row);
      });
    }).catch(function () {
      box.innerHTML = '<div class="lib-empty">مفيش اتصال بالسيرفر.</div>';
    });
  }
  function setPlan(u, days, btn) {
    if (!window.Cloud || !window.Cloud.adminSetPlan) return;
    if (btn) btn.disabled = true;
    window.Cloud.adminSetPlan(u.id, days).then(function (r) {
      if (btn) btn.disabled = false;
      if (r && r.ok) {
        toast(days > 0 ? 'اتفعّل مدفوع ٣٠ يوم' : 'اترجّع مجاني');
        renderAdmin();
        return;
      }
      toast((r && r.reason === 'denied') ? 'الحساب ده مش أدمن' : 'مش عارف أعدّل الخطة دلوقتي');
    }).catch(function () { if (btn) btn.disabled = false; toast('مفيش اتصال بالسيرفر'); });
  }

  function copyText(val, msg) {
    var done = function () { toast(msg || ('اتنسخ: ' + val)); };
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(val).then(done).catch(function () { fallback(); });
        return;
      }
    } catch (e) {}
    fallback();
    function fallback() {
      try {
        var ta = document.createElement('textarea');
        ta.value = val;
        ta.setAttribute('readonly', '');
        ta.style.position = 'fixed'; ta.style.top = '-1000px';
        document.body.appendChild(ta);
        ta.select();
        document.execCommand('copy');
        ta.remove();
        done();
      } catch (e2) { toast('مقدرتش أنسخ — اكتبه بإيدك: ' + val); }
    }
  }

  function prepPayBlock() {
    var row = $('pay-num-row'), num = $('pay-number');
    if (row && num) {
      if (PAY_NUMBER) { num.textContent = PAY_NUMBER; row.hidden = false; }
      else { row.hidden = true; }
    }
    var wa = $('btn-pay-wa');
    if (wa) {
      var msg = 'عايز أشترك في ahmod — خطة الشهر بـ٣٠٠ جنيه.';
      if (acct.on && acct.email) msg += '\nحسابي: ' + acct.email;
      msg += '\nهبعت التحويل إنستاباي / فودافون كاش.';
      wa.href = 'https://wa.me/' + CONTACT_WA + '?text=' + encodeURIComponent(msg);
    }
  }

  function copyPhone() {
    var done = function () { toast('اتنسخ الرقم: ' + CONTACT_PHONE); };
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(CONTACT_PHONE).then(done).catch(function () { legacyCopy(); });
        return;
      }
    } catch (e) {}
    legacyCopy();
    function legacyCopy() {
      try {
        var ta = document.createElement('textarea');
        ta.value = CONTACT_PHONE;
        ta.setAttribute('readonly', '');
        ta.style.position = 'fixed'; ta.style.top = '-1000px';
        document.body.appendChild(ta);
        ta.select();
        document.execCommand('copy');
        ta.remove();
        done();
      } catch (e2) { toast('مقدرتش أنسخ — اكتب الرقم بإيدك: ' + CONTACT_PHONE); }
    }
  }

  function showPay() {
    prepPayBlock();
    var pl = $('btn-pay-login');
    if (pl) pl.hidden = !cloudReady() || acct.on;
    $('pay-backdrop').hidden = false;
    $('pay-dialog').hidden = false;
  }
  function closePay() {
    $('pay-backdrop').hidden = true;
    $('pay-dialog').hidden = true;
  }

  function roomById(id) {
    for (var i = 0; i < state.rooms.length; i++) if (state.rooms[i].id === id) return state.rooms[i];
    return null;
  }
  function roomOf(item) {
    for (var i = 0; i < state.rooms.length; i++) {
      if (state.rooms[i].items.indexOf(item) >= 0) return state.rooms[i];
    }
    return null;
  }
  function area(r) { return (r.w * UNIT_CM / 100) * (r.h * UNIT_CM / 100); }
  /* اختبار داخلي إن الرسم مقياسي بالظبط (١ وحدة = ١ سم) */
  function metricTest() {
    var out = [];
    function chk(name, got, want, tol) {
      var t = (tol == null) ? 1e-9 : tol;
      out.push({ name: name, got: got, want: want, pass: Math.abs(got - want) <= t });
    }
    var bed = BY_KEY['bed160'] || { w: 160, h: 200 };
    chk('سرير 160×200 — العرض (سم)', bed.w * UNIT_CM, 160, 0);
    chk('سرير 160×200 — الطول (سم)', bed.h * UNIT_CM, 200, 0);
    chk('سرير 160×200 — العرض (م)', bed.w * UNIT_CM / 100, 1.6);
    chk('سرير 160×200 — الطول (م)', bed.h * UNIT_CM / 100, 2.0);
    var wall = { x1: 0, y1: 0, x2: 500, y2: 0, t: 12 };
    chk('حيطة 5 م — الطول (سم)', wallLen(wall) * UNIT_CM, 500, 0);
    chk('حيطة 5 م — الطول (م)', wallLen(wall) * UNIT_CM / 100, 5.0);
    var room = { w: 350, h: 400 };
    chk('أوضة 3.50×4.00 — المساحة (م²)', area(room), 14.0);
    chk('مقياس 1:50 — حيطة 5 م على الورق (سم)', (500 * scalePx(50)) / PX_PER_MM / 10, 10.0, 1e-6);
    chk('مقياس 1:100 — حيطة 5 م على الورق (سم)', (500 * scalePx(100)) / PX_PER_MM / 10, 5.0, 1e-6);
    return out;
  }
  function fmt(n) { return (Math.round(n * 100) / 100).toString(); }
  function fmt2(n) { return (Math.round(n * 100) / 100).toFixed(2); }
  function totalArea() { var t = 0; state.rooms.forEach(function (r) { t += area(r); }); return t; }

  var $ = function (id) { return document.getElementById(id); };
  var canvas = $('plan');
  var ctx = canvas.getContext('2d');

  /* ---------------- أدوات رسم ---------------- */
  function roundRect(g, x, y, w, h, r) {
    r = Math.max(0, Math.min(r, Math.abs(w) / 2, Math.abs(h) / 2));
    g.beginPath();
    g.moveTo(x + r, y);
    g.lineTo(x + w - r, y);
    g.quadraticCurveTo(x + w, y, x + w, y + r);
    g.lineTo(x + w, y + h - r);
    g.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    g.lineTo(x + r, y + h);
    g.quadraticCurveTo(x, y + h, x, y + h - r);
    g.lineTo(x, y + r);
    g.quadraticCurveTo(x, y, x + r, y);
    g.closePath();
  }
  function ellipse(g, cx, cy, rx, ry) {
    g.beginPath();
    g.ellipse(cx, cy, Math.abs(rx), Math.abs(ry), 0, 0, Math.PI * 2);
  }
  /* مستطيل ملزوق في حافة: edge 0=فوق 1=يمين 2=تحت 3=شمال */
  function edgeBox(x, y, w, h, edge, t) {
    if (edge === 0) return { x: x, y: y, w: w, h: t };
    if (edge === 1) return { x: x + w - t, y: y, w: t, h: h };
    if (edge === 2) return { x: x, y: y + h - t, w: w, h: t };
    return { x: x, y: y, w: t, h: h };
  }
  /* إحداثيات داخل علبة القطعة من 0 لـ 1، بتحترم اتجاه القطعة (back)
     عشان الشكل L يفضل صح لما القطعة تتلف 90/180/270. */
  function uPt(x, y, w, h, back, u, v) {
    if (back === 1) return { x: x + (1 - v) * w, y: y + u * h };
    if (back === 2) return { x: x + (1 - u) * w, y: y + (1 - v) * h };
    if (back === 3) return { x: x + v * w, y: y + (1 - u) * h };
    return { x: x + u * w, y: y + v * h };
  }
  function uPoly(g, x, y, w, h, back, pts, close) {
    g.beginPath();
    for (var i = 0; i < pts.length; i++) {
      var q = uPt(x, y, w, h, back, pts[i][0], pts[i][1]);
      if (i === 0) g.moveTo(q.x, q.y); else g.lineTo(q.x, q.y);
    }
    if (close !== false) g.closePath();
  }
  function uRect(g, x, y, w, h, back, u0, v0, u1, v1) {
    uPoly(g, x, y, w, h, back, [[u0, v0], [u1, v0], [u1, v1], [u0, v1]]);
  }
  function uLine(g, x, y, w, h, back, u0, v0, u1, v1) {
    var a = uPt(x, y, w, h, back, u0, v0), b = uPt(x, y, w, h, back, u1, v1);
    g.beginPath(); g.moveTo(a.x, a.y); g.lineTo(b.x, b.y); g.stroke();
  }
  function fitText(g, text, maxW, fs, weight) {
    var wt = weight || 600;
    if (maxW < 10) return { t: '', fs: fs };
    g.font = wt + ' ' + fs + 'px "Segoe UI",Tahoma,system-ui,sans-serif';
    var w0 = g.measureText(text).width;
    if (w0 <= maxW) return { t: text, fs: fs };
    var f2 = Math.max(6.5, fs * (maxW / w0));
    if (f2 > 6.6) {
      g.font = wt + ' ' + f2.toFixed(1) + 'px "Segoe UI",Tahoma,system-ui,sans-serif';
      if (g.measureText(text).width <= maxW) return { t: text, fs: f2 };
    }
    var t = text;
    while (t.length > 1 && g.measureText(t + '…').width > maxW) t = t.slice(0, -1);
    g.font = wt + ' ' + f2.toFixed(1) + 'px "Segoe UI",Tahoma,system-ui,sans-serif';
    return { t: t + '…', fs: f2 };
  }

  /* ---------------- رسم قطعة عفش بشكلها ---------------- */
  function paintItem(g, it, sel, s, ox, oy, fsBase) {
    var lib = BY_KEY[it.k] || {};
    var fam = lib.fam || 'table';
    var x = ox + it.x * s, y = oy + it.y * s, w = it.w * s, h = it.h * s;
    var rotDeg = normDeg(it.rot);
    var freeRot = (rotDeg % 90) !== 0;
    var back = freeRot ? 0 : (Math.round(rotDeg / 90) % 4);
    var fill = sel ? '#d3e9dd' : '#f3f5f0';
    var line = sel ? '#1f6f4a' : '#5b6459';
    var detail = sel ? '#a9d3bd' : '#b6c0b2';
    var dark = sel ? '#2c7d59' : '#7c8678';
    // سُمك الخطوط بيتحرك مع حجم القطعة: تفاصيل واضحة على الموبايل ومش بتبقى نقطة في الـPDF
    var LW = Math.max(1, Math.min(2.8, Math.min(w, h) * .045));

    g.save();
    g.lineJoin = 'round';
    g.lineCap = 'round';
    g.strokeStyle = line;
    g.fillStyle = fill;
    g.lineWidth = sel ? Math.max(2.2, LW) : LW;
    if (freeRot) {
      g.translate(x + w / 2, y + h / 2);
      g.rotate(rotDeg * Math.PI / 180);
      x = -w / 2; y = -h / 2;
    }

    if (fam === 'rug' || fam === 'rug_round') {
      g.setLineDash([7, 5]);
      g.fillStyle = 'rgba(198,186,152,.22)';
      g.strokeStyle = '#bdae87';
      g.lineWidth = 1.6;
      if (fam === 'rug_round') {
        ellipse(g, x + w / 2, y + h / 2, w / 2, h / 2); g.fill(); g.stroke();
        g.lineWidth = Math.max(.9, LW * .72);
        ellipse(g, x + w / 2, y + h / 2, w / 2 - 6, h / 2 - 6); g.stroke();
      } else {
        roundRect(g, x, y, w, h, 4); g.fill(); g.stroke();
        g.lineWidth = Math.max(.9, LW * .72);
        roundRect(g, x + 5, y + 5, w - 10, h - 10, 3); g.stroke();
      }
      g.restore();
      return;
    }

    if (fam === 'bed') {
      roundRect(g, x, y, w, h, Math.min(7, w * .06)); g.fill(); g.stroke();
      var hb = edgeBox(x + 2, y + 2, w - 4, h - 4, back, Math.max(10, Math.min(Math.min(w, h) * .26, 30)));
      g.fillStyle = detail;
      roundRect(g, hb.x, hb.y, hb.w, hb.h, 3); g.fill();
      // المخدات
      var gap = Math.max(2, Math.min(hb.w, hb.h) * .12);
      g.fillStyle = sel ? '#f2fbf6' : '#fbfbf8';
      g.strokeStyle = dark; g.lineWidth = Math.max(.85, LW * .65);
      if (hb.w >= hb.h) {
        var n = hb.w > 70 ? 2 : 1;
        var pw = (hb.w - gap * (n + 1)) / n;
        for (var i = 0; i < n; i++) {
          roundRect(g, hb.x + gap + i * (pw + gap), hb.y + gap, pw, hb.h - gap * 2, 3);
          g.fill(); g.stroke();
        }
      } else {
        var n2 = hb.h > 70 ? 2 : 1;
        var ph = (hb.h - gap * (n2 + 1)) / n2;
        for (var j = 0; j < n2; j++) {
          roundRect(g, hb.x + gap, hb.y + gap + j * (ph + gap), hb.w - gap * 2, ph, 3);
          g.fill(); g.stroke();
        }
      }
      // خط البطانية
      g.strokeStyle = dark; g.lineWidth = Math.max(.9, LW * .72);
      g.beginPath();
      if (back === 0) { g.moveTo(x + 3, y + h * .66); g.lineTo(x + w - 3, y + h * .66); }
      else if (back === 2) { g.moveTo(x + 3, y + h * .34); g.lineTo(x + w - 3, y + h * .34); }
      else if (back === 1) { g.moveTo(x + w * .66, y + 3); g.lineTo(x + w * .66, y + h - 3); }
      else { g.moveTo(x + w * .34, y + 3); g.lineTo(x + w * .34, y + h - 3); }
      g.stroke();
    } else if (fam === 'sofa' || fam === 'corner') {
      if (fam === 'corner') {
        var a = Math.min(w, h) * .46;
        g.beginPath();
        g.moveTo(x, y); g.lineTo(x + w, y); g.lineTo(x + w, y + h);
        g.lineTo(x + w - a, y + h); g.lineTo(x + w - a, y + a);
        g.lineTo(x, y + a); g.closePath();
        g.fill(); g.stroke();
        g.fillStyle = detail;
        roundRect(g, x + 2, y + 2, w - 4, Math.min(a * .55, h * .3), 3); g.fill();
        roundRect(g, x + w - Math.min(a * .55, w * .3) - 2, y + 2, Math.min(a * .55, w * .3), h - 4, 3); g.fill();
      } else {
        roundRect(g, x, y, w, h, Math.min(6, Math.min(w, h) * .12)); g.fill(); g.stroke();
        var bt = Math.max(6, Math.min(Math.min(w, h) * .26, 26));
        var bb = edgeBox(x + 1.5, y + 1.5, w - 3, h - 3, back, bt);
        g.fillStyle = detail;
        roundRect(g, bb.x, bb.y, bb.w, bb.h, 3); g.fill();
        var armT = Math.max(4, Math.min(w, h) * .1);
        var vertical = (back === 0 || back === 2);
        g.fillStyle = detail;
        if (vertical) {
          var y0 = back === 0 ? y + bt * .55 : y + 2;
          var hh = h - 4 - bt * .55;
          roundRect(g, x + 2, y0, armT, hh, 2); g.fill();
          roundRect(g, x + w - 2 - armT, y0, armT, hh, 2); g.fill();
        } else {
          var x0 = back === 1 ? x + 2 : x + bt * .55;
          var ww = w - 4 - bt * .55;
          roundRect(g, x0, y + 2, ww, armT, 2); g.fill();
          roundRect(g, x0, y + h - 2 - armT, ww, armT, 2); g.fill();
        }
        // خطوط المقاعد
        var seats = lib.seats || 1;
        g.strokeStyle = dark; g.lineWidth = Math.max(.85, LW * .65);
        if (seats > 1) {
          for (var k = 1; k < seats; k++) {
            g.beginPath();
            if (vertical) {
              var sx = x + armT + (w - armT * 2) * k / seats;
              g.moveTo(sx, y + bt); g.lineTo(sx, y + h - 2);
            } else {
              var sy = y + armT + (h - armT * 2) * k / seats;
              g.moveTo(x + bt, sy); g.lineTo(x + w - 2, sy);
            }
            g.stroke();
          }
        }
      }
    } else if (fam === 'chair') {
      var st = lib.style || 'dining';
      var m = Math.min(w, h);
      var rad = Math.min(7, m * .2);
      // المقعد
      roundRect(g, x, y, w, h, rad); g.fill(); g.stroke();
      if (m > 15 && st !== 'stool') {
        g.strokeStyle = detail; g.lineWidth = Math.max(.9, LW * .72);
        roundRect(g, x + m * .09, y + m * .09, w - m * .18, h - m * .18, Math.max(2, rad * .7));
        g.stroke();
      }
      // مسند الظهر: شريط غامق على الجهة الخلفية
      if (st !== 'stool') {
        var bt = Math.max(2.6, Math.min(m * (st === 'plastic' ? .2 : .26), 16));
        var bb = edgeBox(x, y, w, h, back, bt);
        g.fillStyle = dark; g.strokeStyle = line; g.lineWidth = Math.max(.9, LW * .72);
        roundRect(g, bb.x, bb.y, bb.w, bb.h, Math.min(3, bt * .45)); g.fill(); g.stroke();
      }
      // مساند جانبية (كرسي بمسند / كرسي مكتب)
      if ((st === 'arm' || st === 'office') && m > 14) {
        var at = Math.max(2.2, Math.min(m * .15, 11));
        var al = (back === 0 || back === 2 ? h : w) * .44;
        g.fillStyle = dark;
        if (back === 0 || back === 2) {
          var ay = back === 0 ? y + bt : y + h - bt - al;
          roundRect(g, x, ay, at, al, 1.5); g.fill();
          roundRect(g, x + w - at, ay, at, al, 1.5); g.fill();
        } else {
          var ax = back === 3 ? x + bt : x + w - bt - al;
          roundRect(g, ax, y, al, at, 1.5); g.fill();
          roundRect(g, ax, y + h - at, al, at, 1.5); g.fill();
        }
      }
      // قاعدة كرسي المكتب بخمس عجل
      if (st === 'office' && m > 20) {
        var ocx = x + w / 2, ocy = y + h / 2, orad = Math.min(w, h) * .3;
        g.strokeStyle = dark; g.lineWidth = Math.max(.9, LW * .72);
        g.beginPath();
        for (var oq = 0; oq < 5; oq++) {
          var oa = oq * Math.PI * 2 / 5 - Math.PI / 2;
          g.moveTo(ocx, ocy);
          g.lineTo(ocx + Math.cos(oa) * orad, ocy + Math.sin(oa) * orad);
        }
        g.stroke();
        g.beginPath(); g.arc(ocx, ocy, Math.max(1.6, m * .07), 0, Math.PI * 2);
        g.fillStyle = dark; g.fill();
      }
      g.fillStyle = fill; g.strokeStyle = line;
    } else if (fam === 'table' || fam === 'desk') {
      roundRect(g, x, y, w, h, Math.min(4, Math.min(w, h) * .08)); g.fill(); g.stroke();
      var ins = Math.min(w, h) * .12;
      g.strokeStyle = dark; g.lineWidth = Math.max(.9, LW * .72);
      roundRect(g, x + ins, y + ins, w - ins * 2, h - ins * 2, 2);
      g.stroke();
      if (fam === 'desk') {
        // بلوك الدرج على الجهة الخلفية
        var dr = edgeBox(x + 2, y + 2, w - 4, h - 4, back, Math.max(8, Math.min(w, h) * .26));
        g.fillStyle = detail;
        g.fillRect(dr.x, dr.y, dr.w, dr.h);
        g.strokeStyle = line; g.lineWidth = Math.max(.9, LW * .72);
        g.strokeRect(dr.x, dr.y, dr.w, dr.h);
        // كرسي المكتب قدام المكتب
        var chs = Math.max(9, Math.min(48 * s, Math.min(w, h) * .5));
        var fb = (back + 2) % 4;
        var ccx = x + w / 2, ccy = y + h / 2;
        if (fb === 0) ccy = y - chs * .55; else if (fb === 2) ccy = y + h + chs * .55;
        else if (fb === 1) ccx = x + w + chs * .55; else ccx = x - chs * .55;
        g.fillStyle = fill; g.strokeStyle = line; g.lineWidth = Math.max(.9, LW * .75);
        roundRect(g, ccx - chs / 2, ccy - chs / 2, chs, chs, Math.min(4, chs * .18));
        g.fill(); g.stroke();
        g.fillStyle = dark;
        var bw2 = Math.max(2, chs * .18);
        if (fb === 0) g.fillRect(ccx - chs / 2, ccy + chs / 2 - bw2, chs, bw2);
        else if (fb === 2) g.fillRect(ccx - chs / 2, ccy - chs / 2, chs, bw2);
        else if (fb === 1) g.fillRect(ccx - chs / 2, ccy - chs / 2, bw2, chs);
        else g.fillRect(ccx + chs / 2 - bw2, ccy - chs / 2, bw2, chs);
      }
    } else if (fam === 'dtable') {
      roundRect(g, x, y, w, h, 4); g.fill(); g.stroke();
      g.strokeStyle = dark; g.lineWidth = Math.max(.9, LW * .72);
      roundRect(g, x + 4, y + 4, w - 8, h - 8, 2); g.stroke();
      var cs = Math.max(6, Math.min(45 * s, Math.min(w, h) * .32));
      var gap2 = Math.max(2, 4 * s);
      g.fillStyle = fill; g.strokeStyle = line; g.lineWidth = Math.max(1, LW * .8);
      var n = it.realChairs ? 0 : (lib.chairs || 4);
      var perSide = n === 0 ? 0 : (n >= 6 ? 2 : 1);
      var idx;
      for (idx = 0; idx < perSide; idx++) {
        var cw2 = Math.min(cs, (w - gap2 * 4) / perSide - gap2);
        var cxx = x + gap2 + idx * (cw2 + gap2 * 2) + (w - (perSide * cw2 + (perSide - 1) * gap2 * 2)) / 2;
        roundRect(g, cxx, y - cs - gap2, cw2, cs, 2); g.fill(); g.stroke();
        roundRect(g, cxx, y + h + gap2, cw2, cs, 2); g.fill(); g.stroke();
      }
      if (n > 0 && h > cs * 2 + gap2 * 3) {
        roundRect(g, x - cs - gap2, y + h / 2 - cs / 2, cs, cs, 2); g.fill(); g.stroke();
        roundRect(g, x + w + gap2, y + h / 2 - cs / 2, cs, cs, 2); g.fill(); g.stroke();
      }
    }
    else if (fam === 'ward') {
      roundRect(g, x, y, w, h, 3); g.fill(); g.stroke();
      var doors = lib.doors || 2;
      g.strokeStyle = dark; g.lineWidth = Math.max(.9, LW * .72);
      var horiz = w >= h;
      for (var d = 1; d < doors; d++) {
        g.beginPath();
        if (horiz) { var dx = x + w * d / doors; g.moveTo(dx, y + 2); g.lineTo(dx, y + h - 2); }
        else { var dy = y + h * d / doors; g.moveTo(x + 2, dy); g.lineTo(x + w - 2, dy); }
        g.stroke();
      }
      // خط التعليق (متقطع) جوه الدولاب
      g.strokeStyle = dark; g.setLineDash([4, 3]); g.lineWidth = Math.max(.9, LW * .72);
      g.beginPath();
      if (horiz) { g.moveTo(x + 3, y + h * .5); g.lineTo(x + w - 3, y + h * .5); }
      else { g.moveTo(x + w * .5, y + 3); g.lineTo(x + w * .5, y + h - 3); }
      g.stroke();
      g.setLineDash([]);
      // مقابض الضلف
      g.fillStyle = dark;
      for (var dq = 0; dq < doors; dq++) {
        var cxd = horiz ? x + w * (dq + .5) / doors : x + w * .5;
        var cyd = horiz ? y + h * .5 : y + h * (dq + .5) / doors;
        g.fillRect(cxd - 1.5, cyd - 1.5, 3, 3);
      }
    } else if (fam === 'drawers') {
      roundRect(g, x, y, w, h, 3); g.fill(); g.stroke();
      g.strokeStyle = dark; g.lineWidth = Math.max(.9, LW * .72);
      var rows = h > w ? 3 : 2;
      for (var r2 = 1; r2 < rows; r2++) {
        g.beginPath();
        if (h > w) { var yy = y + h * r2 / rows; g.moveTo(x + 2, yy); g.lineTo(x + w - 2, yy); }
        else { var xx = x + w * r2 / rows; g.moveTo(xx, y + 2); g.lineTo(xx, y + h - 2); }
        g.stroke();
      }
      if (lib.mirror) {
        g.strokeStyle = dark; g.setLineDash([3, 3]);
        g.beginPath(); g.moveTo(x + 3, y + 4); g.lineTo(x + w - 3, y + 4); g.stroke();
        g.setLineDash([]);
      }
    } else if (fam === 'tv') {
      roundRect(g, x, y, w, h, 3); g.fill(); g.stroke();
      var sc = edgeBox(x + 2, y + 2, w - 4, h - 4, back, Math.max(4, Math.min(w, h) * .38));
      g.fillStyle = sel ? '#9dc9b2' : '#cfd4cb';
      g.fillRect(sc.x, sc.y, sc.w, sc.h);
    } else if (fam === 'shelf') {
      roundRect(g, x, y, w, h, 2); g.fill(); g.stroke();
      g.strokeStyle = dark; g.lineWidth = Math.max(.9, LW * .72);
      for (var l = 1; l <= 3; l++) {
        g.beginPath();
        if (w >= h) { var ly = y + h * l / 4; g.moveTo(x + 2, ly); g.lineTo(x + w - 2, ly); }
        else { var lx = x + w * l / 4; g.moveTo(lx, y + 2); g.lineTo(lx, y + h - 2); }
        g.stroke();
      }
    } else if (fam === 'counter') {
      g.fillRect(x, y, w, h); g.strokeRect(x, y, w, h);
      var fr = edgeBox(x, y, w, h, (back + 2) % 4, Math.max(3, Math.min(w, h) * .18));
      g.fillStyle = detail; g.fillRect(fr.x, fr.y, fr.w, fr.h);
      g.strokeStyle = dark; g.lineWidth = Math.max(.9, LW * .72);
      g.strokeRect(fr.x + 1, fr.y + 1, Math.max(0, fr.w - 2), Math.max(0, fr.h - 2));
    } else if (fam === 'ksink') {
      g.fillRect(x, y, w, h); g.strokeRect(x, y, w, h);
      g.fillStyle = detail;
      roundRect(g, x + w * .12, y + h * .16, w * .76, h * .62, 3); g.fill();
      g.strokeStyle = dark; g.lineWidth = Math.max(1, LW * .8); g.stroke();
      g.fillStyle = dark;
      ellipse(g, x + w * .5, y + h * .14, Math.max(1.5, w * .04), Math.max(1.5, h * .05)); g.fill();
    } else if (fam === 'stove') {
      g.fillRect(x, y, w, h); g.strokeRect(x, y, w, h);
      g.strokeStyle = dark; g.lineWidth = Math.max(1, LW * .8);
      var rr = Math.min(w, h) * .17;
      [[.3, .3], [.7, .3], [.3, .7], [.7, .7]].forEach(function (p) {
        ellipse(g, x + w * p[0], y + h * p[1], rr, rr); g.stroke();
      });
    } else if (fam === 'fridge') {
      roundRect(g, x, y, w, h, 3); g.fill(); g.stroke();
      g.strokeStyle = dark; g.lineWidth = Math.max(.9, LW * .72);
      g.beginPath(); g.moveTo(x + 2, y + h * .42); g.lineTo(x + w - 2, y + h * .42); g.stroke();
      g.fillStyle = dark;
      g.fillRect(x + w - 6, y + h * .18, 2, Math.max(4, h * .16));
    } else if (fam === 'washer') {
      roundRect(g, x, y, w, h, 3); g.fill(); g.stroke();
      g.strokeStyle = dark; g.lineWidth = Math.max(1, LW * .85);
      var rad = Math.min(w, h) * .34;
      ellipse(g, x + w / 2, y + h / 2, rad, rad); g.stroke();
      g.lineWidth = Math.max(.9, LW * .72);
      ellipse(g, x + w / 2, y + h / 2, rad * .55, rad * .55); g.stroke();
    } else if (fam === 'bath') {
      roundRect(g, x, y, w, h, Math.min(8, Math.min(w, h) * .3)); g.fill(); g.stroke();
      g.strokeStyle = dark; g.lineWidth = Math.max(1, LW * .8);
      roundRect(g, x + w * .06, y + h * .12, w * .88, h * .76, Math.min(10, h * .3)); g.stroke();
      g.fillStyle = dark;
      ellipse(g, x + w * .88, y + h * .5, Math.max(1.5, w * .015), Math.max(1.5, w * .015)); g.fill();
    } else if (fam === 'shower') {
      g.fillRect(x, y, w, h); g.strokeRect(x, y, w, h);
      g.strokeStyle = dark; g.lineWidth = Math.max(.9, LW * .72); g.setLineDash([4, 4]);
      g.strokeRect(x + w * .1, y + h * .1, w * .8, h * .8);
      g.setLineDash([]);
      g.fillStyle = dark;
      ellipse(g, x + w * .5, y + h * .5, Math.max(1.6, w * .05), Math.max(1.6, w * .05)); g.fill();
    } else if (fam === 'basin') {
      roundRect(g, x, y, w, h, 4); g.fill(); g.stroke();
      g.strokeStyle = dark; g.lineWidth = Math.max(1, LW * .8);
      ellipse(g, x + w / 2, y + h * .55, w * .3, h * .28); g.stroke();
      g.fillStyle = dark;
      ellipse(g, x + w / 2, y + h * .14, Math.max(1.4, w * .035), Math.max(1.4, h * .04)); g.fill();
    } else if (fam === 'wc') {
      var tank = edgeBox(x + 1, y + 1, w - 2, h - 2, back, Math.max(6, Math.min(w, h) * .3));
      g.fillStyle = detail; roundRect(g, tank.x, tank.y, tank.w, tank.h, 2); g.fill();
      g.fillStyle = fill;
      var vert = (back === 0 || back === 2);
      var bx = vert ? x + w * .18 : x + w * .3;
      var by = vert ? y + h * .3 : y + h * .18;
      var bw = vert ? w * .64 : w * .4;
      var bh = vert ? h * .62 : h * .64;
      g.strokeStyle = line; g.lineWidth = Math.max(1.05, LW * .9);
      ellipse(g, bx + bw / 2, by + bh / 2, bw / 2, bh / 2); g.fill(); g.stroke();
    } else if (fam === 'reception') {
      roundRect(g, x, y, w, h, Math.min(10, h * .18)); g.fill(); g.stroke();
      g.strokeStyle = dark; g.lineWidth = Math.max(1, Math.min(w, h) * .06);
      g.beginPath();
      g.moveTo(x + w * .07, y + h * .7);
      g.quadraticCurveTo(x + w / 2, y + h * 1.04, x + w * .93, y + h * .7);
      g.stroke();
      g.fillStyle = detail;
      roundRect(g, x + w * .41, y + h * .16, w * .18, h * .3, 3); g.fill();
    } else if (fam === 'partition') {
      g.fillStyle = 'rgba(150,165,155,.26)';
      roundRect(g, x, y, w, h, 2); g.fill();
      g.setLineDash([6, 4]); g.strokeStyle = line; g.lineWidth = Math.max(1, LW * .85);
      roundRect(g, x, y, w, h, 2); g.stroke();
      g.setLineDash([]);
    } else if (fam === 'rtable') {
      ellipse(g, x + w / 2, y + h / 2, w / 2, h / 2); g.fill(); g.stroke();
      g.strokeStyle = dark; g.lineWidth = Math.max(.9, LW * .72);
      ellipse(g, x + w / 2, y + h / 2, w / 2 - Math.min(w, h) * .12, h / 2 - Math.min(w, h) * .12); g.stroke();
    } else if (fam === 'lamp') {
      var lr = Math.min(w, h) / 2;
      ellipse(g, x + w / 2, y + h / 2, lr, lr); g.fill(); g.stroke();
      g.strokeStyle = dark; g.lineWidth = Math.max(.9, LW * .72);
      for (var li = 0; li < 8; li++) {
        var la = li * Math.PI / 4;
        g.beginPath();
        g.moveTo(x + w / 2 + Math.cos(la) * lr * .55, y + h / 2 + Math.sin(la) * lr * .55);
        g.lineTo(x + w / 2 + Math.cos(la) * lr * .92, y + h / 2 + Math.sin(la) * lr * .92);
        g.stroke();
      }
    } else if (fam === 'strip') {
      g.fillStyle = 'rgba(246,232,178,.7)';
      roundRect(g, x, y, w, h, Math.max(1, h / 2)); g.fill();
      g.strokeStyle = '#c9b878'; g.lineWidth = Math.max(.9, LW * .72); g.stroke();
    } else if (fam === 'curtain') {
      g.fillStyle = 'rgba(214,206,232,.55)';
      g.strokeStyle = '#9d93b8'; g.lineWidth = Math.max(1, LW * .85);
      g.beginPath();
      var amp = Math.max(1.5, Math.min(w, h) * .45);
      var steps = Math.max(4, Math.round(w / 18));
      if (w >= h) {
        for (var ci = 0; ci <= steps; ci++) {
          var cxp = x + w * ci / steps;
          var cyp = y + h / 2 + (ci % 2 ? amp : -amp);
          if (ci === 0) g.moveTo(cxp, cyp); else g.lineTo(cxp, cyp);
        }
      } else {
        for (var cj = 0; cj <= steps; cj++) {
          var cyp2 = y + h * cj / steps;
          var cxp2 = x + w / 2 + (cj % 2 ? amp : -amp);
          if (cj === 0) g.moveTo(cxp2, cyp2); else g.lineTo(cxp2, cyp2);
        }
      }
      g.stroke();
    } else if (fam === 'plant') {
      var pr = Math.min(w, h) / 2;
      ellipse(g, x + w / 2, y + h / 2, pr * .62, pr * .62); g.fill(); g.stroke();
      g.strokeStyle = '#6f9b6a'; g.lineWidth = Math.max(1, LW * .8);
      for (var pi = 0; pi < 6; pi++) {
        var pa = pi * Math.PI / 3 + .3;
        g.beginPath();
        g.moveTo(x + w / 2, y + h / 2);
        g.quadraticCurveTo(x + w / 2 + Math.cos(pa) * pr * .7, y + h / 2 + Math.sin(pa) * pr * .7,
          x + w / 2 + Math.cos(pa) * pr, y + h / 2 + Math.sin(pa) * pr);
        g.stroke();
      }
    } else if (fam === 'art') {
      g.fillStyle = 'rgba(180,196,214,.5)';
      roundRect(g, x, y, w, h, 2); g.fill();
      g.strokeStyle = line; g.lineWidth = Math.max(1, LW * .8); g.stroke();
    } else if (fam === 'stairs') {
      roundRect(g, x, y, w, h, 2); g.fill(); g.stroke();
      g.strokeStyle = dark; g.lineWidth = Math.max(.9, LW * .72);
      var nS = Math.max(4, Math.round(h / 28));
      for (var si = 1; si < nS; si++) {
        var sy2 = y + h * si / nS;
        g.beginPath(); g.moveTo(x + 2, sy2); g.lineTo(x + w - 2, sy2); g.stroke();
      }
      g.beginPath(); g.moveTo(x + w / 2, y + h - 8); g.lineTo(x + w / 2, y + 10); g.stroke();
      g.beginPath(); g.moveTo(x + w / 2 - 5, y + 16); g.lineTo(x + w / 2, y + 9); g.lineTo(x + w / 2 + 5, y + 16); g.stroke();
    } else if (fam === 'box') {
      roundRect(g, x, y, w, h, Math.min(5, Math.min(w, h) * .2)); g.fill(); g.stroke();
      g.strokeStyle = dark; g.lineWidth = Math.max(.9, LW * .72);
      roundRect(g, x + w * .22, y + h * .22, w * .56, h * .56, 2); g.stroke();
    } else if (fam === 'camera') {
      roundRect(g, x + w * .1, y + h * .2, w * .8, h * .55, Math.min(4, w * .08)); g.fill(); g.stroke();
      g.fillStyle = detail;
      ellipse(g, x + w * .5, y + h * .47, w * .17, w * .17); g.fill();
      g.strokeStyle = dark; g.lineWidth = Math.max(1, LW * .8);
      ellipse(g, x + w * .5, y + h * .47, w * .17, w * .17); g.stroke();
      ellipse(g, x + w * .5, y + h * .47, w * .07, w * .07); g.stroke();
      g.beginPath();
      g.moveTo(x + w * .5, y + h * .75); g.lineTo(x + w * .2, y + h * .95);
      g.moveTo(x + w * .5, y + h * .75); g.lineTo(x + w * .8, y + h * .95);
      g.moveTo(x + w * .5, y + h * .75); g.lineTo(x + w * .5, y + h * .97);
      g.stroke();
    } else if (fam === 'mic') {
      // ميكروفون: رأس بشكل كبسولة + شبكة + قاعدة
      var mw = Math.min(w, h);
      g.strokeStyle = line; g.fillStyle = fill;
      g.lineWidth = LW;
      roundRect(g, x + w * .5 - mw * .26, y + h * .12, mw * .52, mw * .5, mw * .26);
      g.fill(); g.stroke();
      g.strokeStyle = dark; g.lineWidth = Math.max(.9, LW * .72);
      for (var mg = 1; mg <= 3; mg++) {
        g.beginPath();
        g.moveTo(x + w * .5 - mw * .18, y + h * .12 + mw * .5 * mg / 4);
        g.lineTo(x + w * .5 + mw * .18, y + h * .12 + mw * .5 * mg / 4);
        g.stroke();
      }
      g.beginPath();
      g.moveTo(x + w * .5, y + h * .62); g.lineTo(x + w * .5, y + h * .82);
      g.moveTo(x + w * .5 - mw * .22, y + h * .88); g.lineTo(x + w * .5 + mw * .22, y + h * .88);
      g.stroke();
    } else if (fam === 'light') {
      var lt = Math.min(w, h);
      g.fillStyle = 'rgba(246,226,150,.85)';
      roundRect(g, x + lt * .28, y + lt * .28, lt * .44, lt * .44, 3); g.fill();
      g.strokeStyle = '#b99b3f'; g.lineWidth = Math.max(1, LW * .8);
      roundRect(g, x + lt * .28, y + lt * .28, lt * .44, lt * .44, 3); g.stroke();
      g.strokeStyle = dark;
      g.beginPath();
      g.moveTo(x + lt * .5, y + lt * .72); g.lineTo(x + lt * .18, y + lt * .96);
      g.moveTo(x + lt * .5, y + lt * .72); g.lineTo(x + lt * .82, y + lt * .96);
      g.stroke();
    } else if (fam === 'cyclo') {
      g.fillStyle = 'rgba(176,190,206,.75)';
      g.fillRect(x, y, w, h);
      g.strokeStyle = '#8b97a6'; g.lineWidth = Math.max(1, LW * .85);
      g.strokeRect(x, y, w, h);
      g.strokeStyle = 'rgba(255,255,255,.9)'; g.lineWidth = 2;
      g.beginPath();
      g.moveTo(x + 4, y + h * .5);
      g.quadraticCurveTo(x + w * .5, y + h * 1.5, x + w - 4, y + h * .5);
      g.stroke();
    } else if (fam === 'monitors') {
      roundRect(g, x, y, w, h, 3); g.fill(); g.stroke();
      g.strokeStyle = dark; g.lineWidth = Math.max(.9, LW * .72);
      var mw = (w - 12) / 4;
      for (var mi = 0; mi < 4; mi++) {
        g.fillStyle = sel ? '#9dc9b2' : '#cfd4cb';
        g.fillRect(x + 4 + mi * (mw + 1.5), y + 4, mw - 1.5, h - 8);
        g.strokeRect(x + 4 + mi * (mw + 1.5), y + 4, mw - 1.5, h - 8);
      }
    } else if (fam === 'printer') {
      roundRect(g, x, y, w, h, 4); g.fill(); g.stroke();
      g.strokeStyle = dark; g.lineWidth = Math.max(.9, LW * .72);
      roundRect(g, x + w * .18, y + h * .16, w * .64, h * .32, 2); g.stroke();
      g.beginPath();
      g.moveTo(x + w * .24, y + h * .62); g.lineTo(x + w * .76, y + h * .62);
      g.moveTo(x + w * .24, y + h * .78); g.lineTo(x + w * .76, y + h * .78);
      g.stroke();
    } else if (fam === 'sofaL') {
      var legL = (lib.leg === 'l');
      var sPoly = legL
        ? [[0, 0], [1, 0], [1, .55], [.38, .55], [.38, 1], [0, 1]]
        : [[0, 0], [1, 0], [1, 1], [.62, 1], [.62, .55], [0, .55]];
      uPoly(g, x, y, w, h, back, sPoly); g.fill(); g.stroke();
      g.fillStyle = detail;
      uRect(g, x, y, w, h, back, .02, .02, .98, .21); g.fill();
      if (legL) { uRect(g, x, y, w, h, back, .79, .2, .98, .53); g.fill(); }
      else { uRect(g, x, y, w, h, back, .02, .2, .21, .53); g.fill(); }
      g.strokeStyle = dark; g.lineWidth = Math.max(.85, LW * .65);
      uLine(g, x, y, w, h, back, .34, .22, .34, .53);
      uLine(g, x, y, w, h, back, .66, .22, .66, .53);
      uLine(g, x, y, w, h, back, legL ? .4 : .6, .56, legL ? .4 : .6, .97);
      g.fillStyle = fill; g.strokeStyle = line;
    } else if (fam === 'sofaU') {
      uPoly(g, x, y, w, h, back, [[0, 0], [1, 0], [1, 1], [.72, 1], [.72, .42], [.28, .42], [.28, 1], [0, 1]]);
      g.fill(); g.stroke();
      g.fillStyle = detail;
      uRect(g, x, y, w, h, back, .02, .02, .98, .2); g.fill();
      uRect(g, x, y, w, h, back, .02, .2, .2, .97); g.fill();
      uRect(g, x, y, w, h, back, .8, .2, .98, .97); g.fill();
      g.strokeStyle = dark; g.lineWidth = Math.max(.85, LW * .65);
      uLine(g, x, y, w, h, back, .28, .62, .72, .62);
      g.fillStyle = fill; g.strokeStyle = line;
    } else if (fam === 'dtableR') {
      var Rr = Math.min(w, h) / 2, cR = x + w / 2, cRy = y + h / 2;
      var nR = lib.chairs || 6;
      var csR = Math.max(6, Math.min(45 * s, Math.min(w, h) * .24));
      g.fillStyle = fill; g.strokeStyle = line; g.lineWidth = Math.max(1, LW * .8);
      for (var ir = 0; ir < nR; ir++) {
        var ar = (ir / nR) * Math.PI * 2 - Math.PI / 2;
        var kx = cR + Math.cos(ar) * (Rr + csR * .62), ky = cRy + Math.sin(ar) * (Rr + csR * .62);
        roundRect(g, kx - csR / 2, ky - csR / 2, csR, csR, 2); g.fill(); g.stroke();
        g.fillStyle = dark;
        var bk = uPt(kx - csR / 2, ky - csR / 2, csR, csR, 0, 0, 0);
        g.fillRect(kx + Math.cos(ar) * csR * .3 - csR * .17, ky + Math.sin(ar) * csR * .3 - csR * .17, csR * .34, csR * .34);
        g.fillStyle = fill;
      }
      ellipse(g, cR, cRy, Rr, Rr); g.fill(); g.stroke();
      g.strokeStyle = dark; g.lineWidth = Math.max(.9, LW * .72);
      ellipse(g, cR, cRy, Rr * .84, Rr * .84); g.stroke();
    } else if (fam === 'dtableO') {
      var nO = lib.chairs || 6, perO = Math.ceil(nO / 2);
      var csO = Math.max(6, Math.min(45 * s, Math.min(w, h) * .3));
      g.fillStyle = fill; g.strokeStyle = line; g.lineWidth = Math.max(1, LW * .8);
      for (var io = 0; io < perO; io++) {
        var uo = (io + 1) / (perO + 1);
        var cxo = x + w * uo, cwo = Math.min(csO, (w - csO) / perO);
        roundRect(g, cxo - cwo / 2, y - csO - 3, cwo, csO, 2); g.fill(); g.stroke();
        roundRect(g, cxo - cwo / 2, y + h + 3, cwo, csO, 2); g.fill(); g.stroke();
        g.fillStyle = dark;
        g.fillRect(cxo - cwo * .17, y - csO * .86, cwo * .34, csO * .22);
        g.fillRect(cxo - cwo * .17, y + h + csO * .64, cwo * .34, csO * .22);
        g.fillStyle = fill;
      }
      ellipse(g, x + w / 2, y + h / 2, w / 2, h / 2); g.fill(); g.stroke();
      g.strokeStyle = dark; g.lineWidth = Math.max(.9, LW * .72);
      ellipse(g, x + w / 2, y + h / 2, w / 2 - Math.min(w, h) * .1, h / 2 - Math.min(w, h) * .1); g.stroke();
    } else if (fam === 'deskL') {
      var dLeg = (lib.leg === 'l');
      uPoly(g, x, y, w, h, back, dLeg
        ? [[0, 0], [1, 0], [1, 1], [.58, 1], [.58, .42], [0, .42]]
        : [[0, 0], [1, 0], [1, .42], [.42, .42], [.42, 1], [0, 1]]);
      g.fill(); g.stroke();
      g.fillStyle = detail;
      uRect(g, x, y, w, h, back, .02, .02, .98, .2); g.fill();
      if (dLeg) { uRect(g, x, y, w, h, back, .8, .2, .98, .98); g.fill(); }
      else { uRect(g, x, y, w, h, back, .02, .2, .2, .98); g.fill(); }
      g.strokeStyle = dark; g.lineWidth = Math.max(.85, LW * .65);
      uLine(g, x, y, w, h, back, .21, .21, .21, .41);
      uLine(g, x, y, w, h, back, .79, .21, .79, .41);
      var dcs = Math.max(9, Math.min(48 * s, Math.min(w, h) * .34));
      g.fillStyle = fill; g.strokeStyle = line; g.lineWidth = Math.max(.9, LW * .75);
      var dcx = x + w * (dLeg ? .76 : .24), dcy = y + h * .72;
      roundRect(g, dcx - dcs / 2, dcy - dcs / 2, dcs, dcs, Math.min(4, dcs * .18));
      g.fill(); g.stroke();
      g.fillStyle = dark;
      g.fillRect(dcx - dcs * .3, dcy + dcs * .34, dcs * .6, Math.max(2, dcs * .12));
    } else if (fam === 'counterL') {
      uPoly(g, x, y, w, h, back, [[0, 0], [1, 0], [1, .34], [.34, .34], [.34, 1], [0, 1]]);
      g.fill(); g.stroke();
      g.strokeStyle = dark; g.lineWidth = Math.max(.9, LW * .72);
      uPoly(g, x, y, w, h, back, [[.04, .04], [.96, .04], [.96, .3], [.3, .3], [.3, .96], [.04, .96]], false);
      g.stroke();
      var hb = uPt(x, y, w, h, back, .55, .1);
      var hbr = Math.min(w, h) * .09;
      ellipse(g, hb.x, hb.y, hbr, hbr * .7); g.stroke();
      var hb2 = uPt(x, y, w, h, back, .72, .1);
      ellipse(g, hb2.x, hb2.y, hbr, hbr * .7); g.stroke();
      var br = uPt(x, y, w, h, back, .12, .55);
      var brr = Math.min(w, h) * .07;
      [[0, 0], [.14, 0], [0, .14], [.14, .14]].forEach(function (o2) {
        var q2 = uPt(x, y, w, h, back, .12 + o2[0] * .6, .55 + o2[1] * .6);
        ellipse(g, q2.x, q2.y, brr, brr); g.stroke();
      });
      g.fillStyle = dark;
      ellipse(g, br.x, br.y, Math.max(1.2, brr * .3), Math.max(1.2, brr * .3)); g.fill();
      g.fillStyle = fill;
    } else if (fam === 'vanity2') {
      roundRect(g, x, y, w, h, 3); g.fill(); g.stroke();
      g.strokeStyle = dark; g.lineWidth = Math.max(1, LW * .8);
      ellipse(g, x + w * .28, y + h * .56, w * .19, h * .28); g.stroke();
      ellipse(g, x + w * .72, y + h * .56, w * .19, h * .28); g.stroke();
      g.fillStyle = dark;
      ellipse(g, x + w * .28, y + h * .16, Math.max(1.3, w * .02), Math.max(1.3, h * .04)); g.fill();
      ellipse(g, x + w * .72, y + h * .16, Math.max(1.3, w * .02), Math.max(1.3, h * .04)); g.fill();
    } else if (fam === 'showerC') {
      var pA = uPt(x, y, w, h, back, 0, 0), pB = uPt(x, y, w, h, back, 1, 0),
        pC = uPt(x, y, w, h, back, 1, .55), pD = uPt(x, y, w, h, back, .55, 1),
        pE = uPt(x, y, w, h, back, 0, 1), pF = uPt(x, y, w, h, back, 1, 1);
      g.beginPath();
      g.moveTo(pA.x, pA.y); g.lineTo(pB.x, pB.y); g.lineTo(pC.x, pC.y);
      g.quadraticCurveTo(pF.x, pF.y, pD.x, pD.y);
      g.lineTo(pE.x, pE.y); g.closePath();
      g.fill(); g.stroke();
      g.setLineDash([4, 4]);
      g.strokeStyle = dark; g.lineWidth = Math.max(.9, LW * .72);
      g.beginPath(); g.moveTo(pC.x, pC.y); g.quadraticCurveTo(pF.x, pF.y, pD.x, pD.y); g.stroke();
      g.setLineDash([]);
      g.fillStyle = dark;
      var dr = uPt(x, y, w, h, back, .3, .3);
      ellipse(g, dr.x, dr.y, Math.max(1.6, Math.min(w, h) * .05), Math.max(1.6, Math.min(w, h) * .05)); g.fill();
    } else if (fam === 'bathC') {
      var bA = uPt(x, y, w, h, back, 0, 0), bB = uPt(x, y, w, h, back, 1, 0),
        bC = uPt(x, y, w, h, back, 1, .5), bD = uPt(x, y, w, h, back, .5, 1),
        bE = uPt(x, y, w, h, back, 0, 1), bF = uPt(x, y, w, h, back, 1, 1);
      g.beginPath();
      g.moveTo(bA.x, bA.y); g.lineTo(bB.x, bB.y); g.lineTo(bC.x, bC.y);
      g.quadraticCurveTo(bF.x, bF.y, bD.x, bD.y);
      g.lineTo(bE.x, bE.y); g.closePath();
      g.fill(); g.stroke();
      g.strokeStyle = dark; g.lineWidth = Math.max(1, LW * .8);
      var iA = uPt(x, y, w, h, back, .09, .09), iB = uPt(x, y, w, h, back, .91, .09),
        iC = uPt(x, y, w, h, back, .91, .48), iD = uPt(x, y, w, h, back, .48, .91),
        iE = uPt(x, y, w, h, back, .09, .91), iF = uPt(x, y, w, h, back, .91, .91);
      g.beginPath();
      g.moveTo(iA.x, iA.y); g.lineTo(iB.x, iB.y); g.lineTo(iC.x, iC.y);
      g.quadraticCurveTo(iF.x, iF.y, iD.x, iD.y);
      g.lineTo(iE.x, iE.y); g.closePath(); g.stroke();
      g.fillStyle = dark;
      var tdr = uPt(x, y, w, h, back, .84, .84);
      ellipse(g, tdr.x, tdr.y, Math.max(1.6, w * .02), Math.max(1.6, w * .02)); g.fill();
    } else if (fam === 'wardC') {
      uPoly(g, x, y, w, h, back, [[0, 0], [1, 0], [1, .45], [.45, .45], [.45, 1], [0, 1]]);
      g.fill(); g.stroke();
      g.strokeStyle = dark; g.lineWidth = Math.max(.9, LW * .72);
      uLine(g, x, y, w, h, back, .5, .02, .5, .43);
      uLine(g, x, y, w, h, back, .02, .5, .43, .5);
      g.setLineDash([4, 3]);
      uLine(g, x, y, w, h, back, .2, .05, .2, .4);
      uLine(g, x, y, w, h, back, .05, .7, .4, .7);
      g.setLineDash([]);
    } else if (fam === 'tvC') {
      uPoly(g, x, y, w, h, back, [[0, 0], [1, 0], [1, .3], [.3, 1], [0, 1]]);
      g.fill(); g.stroke();
      g.fillStyle = detail;
      uRect(g, x, y, w, h, back, .1, .06, .9, .24); g.fill();
      g.strokeStyle = dark; g.lineWidth = Math.max(.9, LW * .72);
      uLine(g, x, y, w, h, back, .3, .3, .06, .9);
    } else if (fam === 'bedRound') {
      ellipse(g, x + w / 2, y + h / 2, w / 2, h / 2); g.fill(); g.stroke();
      g.fillStyle = detail;
      ellipse(g, x + w / 2, y + h * .32, w * .3, h * .17); g.fill();
      g.strokeStyle = dark; g.lineWidth = Math.max(.85, LW * .65);
      ellipse(g, x + w / 2, y + h * .32, w * .3, h * .17); g.stroke();
      g.beginPath();
      g.arc(x + w / 2, y + h / 2, Math.min(w, h) * .46, Math.PI * 0.15, Math.PI * 0.85);
      g.stroke();
    } else if (fam === 'stairsL') {
      uPoly(g, x, y, w, h, back, [[0, 0], [.5, 0], [.5, .55], [1, .55], [1, 1], [0, 1]]);
      g.fill(); g.stroke();
      g.strokeStyle = dark; g.lineWidth = Math.max(.9, LW * .72);
      var nSt = 6, si2;
      for (si2 = 1; si2 < nSt; si2++) {
        uLine(g, x, y, w, h, back, 0, si2 / nSt * .55, .5, si2 / nSt * .55);
      }
      for (si2 = 1; si2 < nSt; si2++) {
        uLine(g, x, y, w, h, back, .5 + (1 - .5) * si2 / nSt, .55, .5 + (1 - .5) * si2 / nSt, 1);
      }
      uLine(g, x, y, w, h, back, .25, .95, .25, .05);
      var sTip = uPt(x, y, w, h, back, .25, .05), sTip2 = uPt(x, y, w, h, back, .12, .18), sTip3 = uPt(x, y, w, h, back, .38, .18);
      g.beginPath(); g.moveTo(sTip2.x, sTip2.y); g.lineTo(sTip.x, sTip.y); g.lineTo(sTip3.x, sTip3.y); g.stroke();
    } else if (fam === 'shelfL') {
      uPoly(g, x, y, w, h, back, [[0, 0], [1, 0], [1, .3], [.3, .3], [.3, 1], [0, 1]]);
      g.fill(); g.stroke();
      g.strokeStyle = dark; g.lineWidth = Math.max(.9, LW * .72);
      var sl;
      for (sl = 1; sl <= 2; sl++) {
        uLine(g, x, y, w, h, back, 0, sl * .1, .3, sl * .1);
        uLine(g, x, y, w, h, back, sl * .1, .3, sl * .1, 1);
      }
    } else if (fam === 'colRound') {
      ellipse(g, x + w / 2, y + h / 2, w / 2, h / 2); g.fill(); g.stroke();
      g.strokeStyle = dark; g.lineWidth = Math.max(.9, LW * .72);
      ellipse(g, x + w / 2, y + h / 2, w * .3, h * .3); g.stroke();
    } else if (fam === 'piano') {
      roundRect(g, x, y, w, h, 3); g.fill(); g.stroke();
      g.fillStyle = detail;
      var kb = edgeBox(x + 2, y + 2, w - 4, h - 4, (back + 2) % 4, Math.max(6, Math.min(w, h) * .3));
      g.fillRect(kb.x, kb.y, kb.w, kb.h);
      g.strokeStyle = dark; g.lineWidth = Math.max(.9, LW * .6);
      var keys = 10, kk;
      for (kk = 1; kk < keys; kk++) {
        if (kb.w > kb.h) {
          var kx2 = kb.x + kb.w * kk / keys;
          g.beginPath(); g.moveTo(kx2, kb.y); g.lineTo(kx2, kb.y + kb.h); g.stroke();
        } else {
          var ky2 = kb.y + kb.h * kk / keys;
          g.beginPath(); g.moveTo(kb.x, ky2); g.lineTo(kb.x + kb.w, ky2); g.stroke();
        }
      }
    } else {
      roundRect(g, x, y, w, h, 3); g.fill(); g.stroke();
    }

    /* الاسم والمقاس */
    var innerW = w - 8, innerH = h - 6;
    var base = fsBase || 11;
    var fs0 = Math.min(base, Math.max(6.5, Math.min(w * .19, h * .42)));
    if (innerH >= fs0 + 3 && innerW > 16 && fs0 >= 6.4 && (fsBase > 11 || s >= 0.42) && (fsBase > 11 || (w >= 76 && h >= 46))) {
      var ft = fitText(g, it.name, innerW, fs0, 600);
      var fs = ft.fs;
      g.textAlign = 'center';
      g.textBaseline = 'middle';
      g.direction = 'rtl';
      g.lineJoin = 'round';
      g.strokeStyle = 'rgba(255,255,255,.94)';
      g.lineWidth = 3;
      var cx2 = x + w / 2, cy2 = y + h / 2;
      var two = h >= fs * 3.3 && w >= fs * 4.6;
      g.font = '600 ' + fs + 'px "Segoe UI",Tahoma,system-ui,sans-serif';
      if (two) {
        g.strokeText(ft.t, cx2, cy2 - fs * .5);
        g.fillStyle = sel ? '#123f2b' : '#33362f';
        g.fillText(ft.t, cx2, cy2 - fs * .5);
        var dt = fmt(it.w) + '×' + fmt(it.h);
        var f2 = fs - 1;
        g.font = '400 ' + f2 + 'px "Segoe UI",Tahoma,system-ui,sans-serif';
        g.direction = 'ltr';
        g.strokeText(dt, cx2, cy2 + fs * .85);
        g.fillStyle = sel ? '#2f7355' : '#7f867b';
        g.fillText(dt, cx2, cy2 + fs * .85);
      } else {
        g.strokeText(ft.t, cx2, cy2);
        g.fillStyle = sel ? '#123f2b' : '#33362f';
        g.fillText(ft.t, cx2, cy2);
      }
    }
    g.restore();
  }

  /* ---------------- العرض ---------------- */
  var dpr = 1, cw = 0, ch = 0, view = { s: 1, ox: 0, oy: 0 };

  function resizeCanvas() {
    var stage = $('stage');
    var rect = stage.getBoundingClientRect();
    dpr = Math.min(window.devicePixelRatio || 1, 3);
    cw = Math.round(rect.width); ch = Math.round(rect.height);
    canvas.width = Math.round(cw * dpr); canvas.height = Math.round(ch * dpr);
    canvas.style.width = cw + 'px'; canvas.style.height = ch + 'px';
  }

  function boundsRooms() {
    if (!state.rooms.length) return { x: 0, y: 0, w: 500, h: 400 };
    var ra = Infinity, rb = Infinity, rc = -Infinity, rd = -Infinity;
    state.rooms.forEach(function (r) {
      ra = Math.min(ra, r.x); rb = Math.min(rb, r.y);
      rc = Math.max(rc, r.x + r.w); rd = Math.max(rd, r.y + r.h);
    });
    return { x: ra, y: rb, w: Math.max(100, rc - ra), h: Math.max(100, rd - rb) };
  }

  function bounds() {
    if (!state.rooms.length && !wallsArr().length) return { x: 0, y: 0, w: 500, h: 400 };
    var a = Infinity, b = Infinity, c = -Infinity, d = -Infinity;
    state.rooms.forEach(function (r) {
      a = Math.min(a, r.x); b = Math.min(b, r.y);
      c = Math.max(c, r.x + r.w); d = Math.max(d, r.y + r.h);
    });
    // الحياط والأعمدة بتوسّع حدود الرسم عشان تبان كاملة
    wallsArr().forEach(function (w) {
      a = Math.min(a, w.x1, w.x2); b = Math.min(b, w.y1, w.y2);
      c = Math.max(c, w.x1, w.x2); d = Math.max(d, w.y1, w.y2);
    });
    colsArr().forEach(function (k) {
      a = Math.min(a, k.x - k.d / 2); b = Math.min(b, k.y - k.d / 2);
      c = Math.max(c, k.x + k.d / 2); d = Math.max(d, k.y + k.d / 2);
    });
    if (!isFinite(a)) return { x: 0, y: 0, w: 500, h: 400 };
    return { x: a, y: b, w: Math.max(100, c - a), h: Math.max(100, d - b) };
  }

  /* كاميرا حرة: المقياس ثابت والتحريك مش مربوط بحافة */
  var cam = { base: 1, fx: 250, fy: 200, zoom: 1, panX: 0, panY: 0 };
  var ZMIN = 0.1, ZMAX = 6;
  function computeView() {
    var s = cam.base * cam.zoom;
    return { s: s, ox: cw / 2 - cam.fx * s + cam.panX, oy: ch / 2 - cam.fy * s + cam.panY };
  }
  function fitView() {
    var bb = bounds();
    var w = Math.max(80, bb.w + WALL * 2), h = Math.max(80, bb.h + WALL * 2);
    cam.base = Math.min((cw - 88) / w, (ch - 96) / h);
    if (!isFinite(cam.base) || cam.base <= 0.01) cam.base = 1;
    cam.fx = bb.x + bb.w / 2;
    cam.fy = bb.y + bb.h / 2;
    cam.zoom = 1;
    cam.panX = 0;
    cam.panY = 0;
    view = computeView();
  }
  function zoomAt(mx, my, factor) {
    var before = { x: (mx - view.ox) / view.s, y: (my - view.oy) / view.s };
    cam.zoom = Math.max(ZMIN, Math.min(ZMAX, cam.zoom * factor));
    var nv = computeView();
    cam.panX += mx - (nv.ox + before.x * nv.s);
    cam.panY += my - (nv.oy + before.y * nv.s);
    view = computeView();
  }
  function toScreenX(x) { return view.ox + x * view.s; }
  function toScreenY(y) { return view.oy + y * view.s; }
  function toWorldX(px) { return (px - view.ox) / view.s; }
  function toWorldY(py) { return (py - view.oy) / view.s; }

  function isRug(it) { var f = (BY_KEY[it.k] || {}).fam; return f === 'rug' || f === 'rug_round'; }
  function drawOrder(items) {
    var rugs = [], rest = [];
    items.forEach(function (it) { (isRug(it) ? rugs : rest).push(it); });
    return rugs.concat(rest);
  }

  /* ---------------- الأبواب والشبابيك ---------------- */
  function overlap1D(a, aw, b, bw) {
    return Math.min(a + aw, b + bw) - Math.max(a, b);
  }
  function sideLength(r, s) { return (s === 'n' || s === 's') ? r.w : r.h; }
  function neighboursOf(r, rooms) {
    var nb = { n: [], s: [], w: [], e: [] };
    rooms.forEach(function (o) {
      if (o === r) return;
      if (Math.abs((o.y + o.h) - r.y) <= 3 && overlap1D(o.x, o.w, r.x, r.w) > 40) nb.n.push(o);
      if (Math.abs(o.y - (r.y + r.h)) <= 3 && overlap1D(o.x, o.w, r.x, r.w) > 40) nb.s.push(o);
      if (Math.abs((o.x + o.w) - r.x) <= 3 && overlap1D(o.y, o.h, r.y, r.h) > 40) nb.w.push(o);
      if (Math.abs(o.x - (r.x + r.w)) <= 3 && overlap1D(o.y, o.h, r.y, r.h) > 40) nb.e.push(o);
    });
    return nb;
  }
  function sharedSpan(r, o, s) {
    if (s === 'n' || s === 's') {
      var a = Math.max(r.x, o.x), b = Math.min(r.x + r.w, o.x + o.w);
      return { from: a - r.x, to: b - r.x };
    }
    var c = Math.max(r.y, o.y), d = Math.min(r.y + r.h, o.y + o.h);
    return { from: c - r.y, to: d - r.y };
  }
  /* باب لكل أوضة + شبابيك على الحيطة الخارجية — أوتوماتيك */
  function autoOpenings() {
    var floors = (state.floors && state.floors.length) ? state.floors : [{ rooms: state.rooms }];
    floors.forEach(function (fl) { autoOpeningsFloor(fl.rooms || []); });
  }
  function autoOpeningsFloor(rooms) {
    if (!rooms || !rooms.length) return;
    rooms.forEach(function (r) {
      if (r.auto === false) { r.doors = []; r.windows = []; return; }
      var nb = neighboursOf(r, rooms);
      var sides = ['n', 's', 'w', 'e'];
      var shared = sides.filter(function (s) { return nb[s].length > 0; });
      var ext = sides.filter(function (s) { return nb[s].length === 0; });
      var isHall = (r.kind === 'hall');
      var doorSide = null, doorC = 0.5, doorW = 90;
      if (isHall) {
        var byLen = ext.slice().sort(function (a, b) { return sideLength(r, b) - sideLength(r, a); });
        doorSide = byLen[0] || 's';
      } else {
        var hallSide = shared.filter(function (s) {
          return nb[s].some(function (o) { return o.kind === 'hall'; });
        })[0];
        if (hallSide) {
          var ho = nb[hallSide].filter(function (o) { return o.kind === 'hall'; })[0];
          var sp = sharedSpan(r, ho, hallSide);
          doorSide = hallSide;
          doorC = (sp.from + sp.to) / 2;
        } else if (shared.length) {
          var best = shared[0], bestSpan = 0;
          shared.forEach(function (s) {
            nb[s].forEach(function (o) {
              var sp2 = sharedSpan(r, o, s);
              if (sp2.to - sp2.from > bestSpan) { bestSpan = sp2.to - sp2.from; best = s; doorC = (sp2.from + sp2.to) / 2; }
            });
          });
          doorSide = best;
        } else {
          var byLen2 = ext.slice().sort(function (a, b) { return sideLength(r, b) - sideLength(r, a); });
          doorSide = byLen2[0] || 's';
        }
      }
      var len = sideLength(r, doorSide);
      doorW = Math.min(90, Math.max(70, len - 40));
      doorC = Math.max(doorW / 2 + 8, Math.min(len - doorW / 2 - 8, doorC));
      r.doors = [{ s: doorSide, c: Math.round(doorC), w: Math.round(doorW) }];
      r.windows = [];
      ext.forEach(function (s) {
        if (s === doorSide) return;
        var L = sideLength(r, s);
        if (L < 170) return;
        var ww = Math.min(170, L - 60);
        r.windows.push({ s: s, c: Math.round(L / 2), w: Math.round(ww) });
      });
    });
  }

  /* ترسم فتحات الباب والشباك على حيطة أوضة (للشاشة وللـPDF) */
  function paintOpenings(g, r, s, toX, toY, thick) {
    var X = toX(r.x), Y = toY(r.y), W = r.w * s, H = r.h * s;
    function xform(side) {
      if (side === 's') g.transform(1, 0, 0, 1, X, Y + H);
      else if (side === 'n') g.transform(-1, 0, 0, -1, X + W, Y);
      else if (side === 'w') g.transform(0, 1, -1, 0, X, Y);
      else g.transform(0, -1, 1, 0, X + W, Y + H);
    }
    (r.doors || []).forEach(function (d) {
      var dw = d.w * s;
      var u0 = d.c * s - dw / 2;
      g.save();
      xform(d.s);
      g.fillStyle = '#ffffff';
      g.fillRect(u0, -thick, dw, thick * 2);
      g.strokeStyle = '#8f968a';
      g.lineWidth = 1.15;
      g.beginPath(); g.moveTo(u0, 0); g.lineTo(u0, -dw); g.stroke();
      g.beginPath(); g.arc(u0, 0, dw, -Math.PI / 2, 0); g.stroke();
      g.restore();
    });
    (r.windows || []).forEach(function (w2) {
      var ww = w2.w * s;
      var u0 = w2.c * s - ww / 2;
      g.save();
      xform(w2.s);
      g.fillStyle = '#ffffff';
      g.fillRect(u0, -thick, ww, thick * 2);
      g.strokeStyle = '#6f8a80';
      g.lineWidth = Math.max(1.1, thick * .22);
      g.beginPath(); g.moveTo(u0, thick * .5); g.lineTo(u0 + ww, thick * .5); g.stroke();
      g.lineWidth = 1;
      g.beginPath();
      g.moveTo(u0, 0); g.lineTo(u0 + ww, 0);
      g.moveTo(u0, thick); g.lineTo(u0 + ww, thick);
      g.moveTo(u0, 0); g.lineTo(u0, thick);
      g.moveTo(u0 + ww, 0); g.lineTo(u0 + ww, thick);
      g.stroke();
      g.restore();
    });
  }

  function drawPlan() {
    view = computeView();
    tagBoxes = {};

    autoOpenings();
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, cw, ch);
    ctx.fillStyle = '#eeece4';
    ctx.fillRect(0, 0, cw, ch);
    if (!state.rooms.length) {
      var bx = 26, by = cw * .34, bw = cw - 52, bh = Math.min(210, ch * .34);
      ctx.save();
      ctx.setLineDash([8, 6]);
      ctx.strokeStyle = '#c9c5b7';
      ctx.lineWidth = 2;
      roundRect(ctx, bx, by, bw, bh, 16);
      ctx.stroke();
      ctx.restore();
      ctx.direction = 'rtl';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = '#8d8a7e';
      ctx.font = '700 17px "Segoe UI",Tahoma,system-ui,sans-serif';
      ctx.fillText('ابدأ بأول أوضة', cw / 2, by + bh / 2 - 16);
      ctx.font = '400 13px "Segoe UI",Tahoma,system-ui,sans-serif';
      ctx.fillStyle = '#a5a294';
      ctx.fillText('اضغط «+ إضافة» واختار أوضة أو باب أو عفش', cw / 2, by + bh / 2 + 12);
      return;
    }

    var s = view.s;

    // 1) الحيطة الخارجية
    ctx.fillStyle = '#2f322c';
    state.rooms.forEach(function (r) {
      ctx.fillRect(toScreenX(r.x - WALL), toScreenY(r.y - WALL), (r.w + WALL * 2) * s, (r.h + WALL * 2) * s);
    });

    // 2) الأرضية
    state.rooms.forEach(function (r) {
      var X = toScreenX(r.x), Y = toScreenY(r.y), W = r.w * s, H = r.h * s;
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(X, Y, W, H);
      if (s * GRID > 9) {
        ctx.strokeStyle = '#f0eee7';
        ctx.lineWidth = 1;
        ctx.beginPath();
        for (var gx = GRID; gx < r.w; gx += GRID) {
          var px = Math.round(X + gx * s) + .5;
          ctx.moveTo(px, Y); ctx.lineTo(px, Y + H);
        }
        for (var gy = GRID; gy < r.h; gy += GRID) {
          var py = Math.round(Y + gy * s) + .5;
          ctx.moveTo(X, py); ctx.lineTo(X + W, py);
        }
        ctx.stroke();
      }
    });

    // 3) حدود الأوض (حيط داخلي بين الأوض)
    state.rooms.forEach(function (r) {
      var sel = ui.sel && ui.sel.type === 'room' && ui.sel.id === r.id;
      ctx.strokeStyle = sel ? '#1f6f4a' : '#2f322c';
      ctx.lineWidth = sel ? 2.5 : 1.6;
      ctx.strokeRect(toScreenX(r.x) + .5, toScreenY(r.y) + .5, r.w * s, r.h * s);
    });

    // 3ب) الأبواب والشبابيك
    state.rooms.forEach(function (r) {
      paintOpenings(ctx, r, s, toScreenX, toScreenY, WALL * s);
    });

    // 3ج) الحياط الداخلية والأعمدة والفتحات اليدوية
    drawStruct(ctx, s, toScreenX, toScreenY, { sel: ui.sel });
    if (gesture && gesture.type === 'drawWall') {
      ctx.save();
      ctx.strokeStyle = '#1f6f4a';
      ctx.globalAlpha = .55;
      ctx.lineCap = 'round';
      ctx.lineWidth = Math.max(6, ST_T * s);
      ctx.beginPath();
      ctx.moveTo(toScreenX(gesture.x0), toScreenY(gesture.y0));
      ctx.lineTo(toScreenX(gesture.x1), toScreenY(gesture.y1));
      ctx.stroke();
      ctx.restore();
    }

    // 4) أسماء الأوض (علامة مائية تحت العفش)
    state.rooms.forEach(function (r) { drawRoomTag(r); });

    // 5) العفش
    state.rooms.forEach(function (r) {
      var ox = toScreenX(r.x), oy = toScreenY(r.y);
      var selItem = (ui.sel && ui.sel.type === 'item') ? ui.sel.id : null;
      drawOrder(r.items).forEach(function (it) {
        paintItem(ctx, it, it.id === selItem, s, ox, oy, 11);
      });
    });

    if (ui.ghost) drawGhost();

    // 5ب) تحذير التراكب
    if (!gesture) {
      computeProblems();
      drawProblemMarks();
    } else {
      problems = { ids: {}, n: 0, msg: '' };
    }
    updateWarnBar();

    // 6) مقاس الشقة كله
    drawFlatDims();
    if (qs && qs.get('dbg') === '1') {
      window.__view = { s: view.s, ox: view.ox, oy: view.oy, panX: ui.panX, panY: ui.panY, cw: cw, ch: ch,
        mode: ui.mode, g: gesture && gesture.type, tags: tagBoxes, sel: ui.sel,
        cam: { base: cam.base, zoom: cam.zoom, panX: cam.panX, panY: cam.panY, fx: cam.fx, fy: cam.fy },
        ghost: ui.ghost ? { x: ui.ghost.x, y: ui.ghost.y, n: ui.ghost.item.n } : null,
        opens: opensArr().map(function (o) {
          var w = wallById(o.wallId); if (!w) return null;
          var an = Math.atan2(w.y2 - w.y1, w.x2 - w.x1);
          return { id: o.id, wallId: o.wallId, pos: o.pos, sx: toScreenX(w.x1 + Math.cos(an) * o.pos), sy: toScreenY(w.y1 + Math.sin(an) * o.pos) };
        }).filter(Boolean),
        cols: colsArr().map(function (c) { return { id: c.id, sx: toScreenX(c.x), sy: toScreenY(c.y) }; }) };
    }
  }

  function tagWorldY(r) {
    var cands = [r.h - 34, r.h * .5, 34, r.h * .72, r.h * .28];
    var ops = opensArr();
    for (var i = 0; i < cands.length; i++) {
      var cy = cands[i];
      var clash = (r.items || []).some(function (it) {
        if (isRug(it)) return false;
        return it.y < cy + 16 && it.y + it.h > cy - 16;
      });
      if (!clash) {
        clash = ops.some(function (o) {
          var w = wallById(o.wallId);
          if (!w) return false;
          var ang = Math.atan2(w.y2 - w.y1, w.x2 - w.x1);
          var ox = w.x1 + Math.cos(ang) * o.pos, oy = w.y1 + Math.sin(ang) * o.pos;
          return Math.abs(oy - (r.y + cy)) < 60 && ox > r.x - 30 && ox < r.x + r.w + 30;
        });
      }
      if (!clash) return cy;
    }
    return r.h - 34;
  }
  var tagBoxes = {};
  function drawRoomTag(r) {
    var X = toScreenX(r.x), Y = toScreenY(r.y), W = r.w * view.s, H = r.h * view.s;
    if (W < 44 || H < 24) return;
    var fs = Math.max(8.5, Math.min(15, W / 11));
    var label = r.name + ' · ' + fmt(r.w / 100) + '×' + fmt(r.h / 100) + ' م';
    ctx.font = '700 ' + fs + 'px "Segoe UI",Tahoma,system-ui,sans-serif';
    var ft = fitText(ctx, label, Math.max(60, W - 6), fs, 700);
    var cy = toScreenY(r.y + tagWorldY(r));
    var tw = ctx.measureText(ft.t).width;
    var gripW = Math.max(10, ft.fs * .85);
    var ph = Math.max(19, ft.fs * 2.1);
    var pw = Math.min(Math.max(46, W + 40), tw + gripW + 22);
    var px = X + W / 2 - pw / 2, py = cy - ph / 2;
    tagBoxes[r.id] = { x: px, y: py, w: pw, h: ph };
    ctx.save();
    roundRect(ctx, px, py, pw, ph, ph / 2);
    ctx.fillStyle = 'rgba(255,255,255,.95)';
    ctx.fill();
    ctx.strokeStyle = '#d7d3c6';
    ctx.lineWidth = 1;
    ctx.stroke();
    ctx.fillStyle = '#b0aa9a';
    var gx = px + pw - gripW - 3, gy = cy;
    for (var i = 0; i < 3; i++) {
      for (var j = 0; j < 2; j++) {
        ctx.beginPath();
        ctx.arc(gx + j * (gripW / 2), gy - ph * .19 + i * (ph * .19), Math.max(.9, ph * .055), 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.direction = 'rtl';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#8d8a7e';
    ctx.font = '700 ' + ft.fs + 'px "Segoe UI",Tahoma,system-ui,sans-serif';
    ctx.fillText(ft.t, px + (pw - gripW - 6) / 2 + 1, cy);
    ctx.restore();
  }
  function tagHit(px, py) {
    for (var i = state.rooms.length - 1; i >= 0; i--) {
      var b = tagBoxes[state.rooms[i].id];
      if (b && px >= b.x - 5 && px <= b.x + b.w + 5 && py >= b.y - 5 && py <= b.y + b.h + 5) return state.rooms[i];
    }
    return null;
  }
  function wallRoom(w) {
    var mx = (w.x1 + w.x2) / 2, my = (w.y1 + w.y2) / 2, best = null, bd = 1e9;
    state.rooms.forEach(function (r) {
      var dx = Math.max(r.x - mx, 0, mx - (r.x + r.w));
      var dy = Math.max(r.y - my, 0, my - (r.y + r.h));
      var d = Math.sqrt(dx * dx + dy * dy);
      if (d < bd) { bd = d; best = r; }
    });
    return bd <= 30 ? best : null;
  }
  function roomAttach(r) {
    var tol = 16;
    function onEdge(x, y) {
      var nearV = (Math.abs(x - r.x) <= tol || Math.abs(x - (r.x + r.w)) <= tol) && y >= r.y - tol && y <= r.y + r.h + tol;
      var nearH = (Math.abs(y - r.y) <= tol || Math.abs(y - (r.y + r.h)) <= tol) && x >= r.x - tol && x <= r.x + r.w + tol;
      return nearV || nearH;
    }
    var ws = wallsArr().filter(function (w) { return onEdge(w.x1, w.y1) && onEdge(w.x2, w.y2); });
    var cs = colsArr().filter(function (c) {
      return c.x >= r.x - tol && c.x <= r.x + r.w + tol && c.y >= r.y - tol && c.y <= r.y + r.h + tol;
    });
    return {
      walls: ws.map(function (w) { return { id: w.id, x1: w.x1, y1: w.y1, x2: w.x2, y2: w.y2 }; }),
      cols: cs.map(function (c) { return { id: c.id, x: c.x, y: c.y }; })
    };
  }
  function applyAttached(att, dx, dy) {
    if (!att) return;
    (att.walls || []).forEach(function (o) {
      var w = wallById(o.id);
      if (!w) return;
      w.x1 = o.x1 + dx; w.y1 = o.y1 + dy; w.x2 = o.x2 + dx; w.y2 = o.y2 + dy;
    });
    (att.cols || []).forEach(function (o) {
      var c = null;
      colsArr().forEach(function (k) { if (k.id === o.id) c = k; });
      if (c) { c.x = o.x + dx; c.y = o.y + dy; }
    });
  }
  function moveOpening(op, wx, wy) {
    var w = wallForPoint(wx, wy, 60);
    if (!w) return false;
    var pr = ptSeg(wx, wy, w.x1, w.y1, w.x2, w.y2);
    var L = wallLen(w);
    var step = snapOn ? 10 : 5;
    var pos = Math.round(pr.t * L / step) * step;
    pos = Math.max(op.w / 2, Math.min(L - op.w / 2, pos));
    op.wallId = w.id;
    op.pos = pos;
    return true;
  }


  function drawFlatDims() {
    var bb = bounds();
    var X = toScreenX(bb.x), Y = toScreenY(bb.y), W = bb.w * view.s, H = bb.h * view.s;
    var off = WALL * view.s + 15;
    var fs = 10.5;
    ctx.font = '600 ' + fs + 'px "Segoe UI",Tahoma,system-ui,sans-serif';
    ctx.direction = 'rtl';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.strokeStyle = '#b7bcb1';
    ctx.lineWidth = 1;

    var yb = Y + H + off;
    ctx.beginPath(); ctx.moveTo(X, yb); ctx.lineTo(X + W, yb); ctx.stroke();
    var t = fmt(bb.w / 100) + ' م';
    var tw = ctx.measureText(t).width;
    ctx.fillStyle = '#eeece4';
    ctx.fillRect(X + W / 2 - tw / 2 - 4, yb - fs * .8, tw + 8, fs * 1.6);
    ctx.fillStyle = '#5f655a';
    ctx.fillText(t, X + W / 2, yb);

    var xl = X - off;
    ctx.beginPath(); ctx.moveTo(xl, Y); ctx.lineTo(xl, Y + H); ctx.stroke();
    ctx.save();
    ctx.translate(xl, Y + H / 2);
    ctx.rotate(-Math.PI / 2);
    var t2 = fmt(bb.h / 100) + ' م';
    var tw2 = ctx.measureText(t2).width;
    ctx.fillStyle = '#eeece4';
    ctx.fillRect(-tw2 / 2 - 4, -fs * .8, tw2 + 8, fs * 1.6);
    ctx.fillStyle = '#5f655a';
    ctx.fillText(t2, 0, 0);
    ctx.restore();
  }

  /* ---------------- اللمس ---------------- */
  var pointers = {}, gesture = null;

  function localPoint(e) {
    var rect = canvas.getBoundingClientRect();
    return { x: e.clientX - rect.left, y: e.clientY - rect.top };
  }
  function hitItem(wx, wy) {
    for (var i = state.rooms.length - 1; i >= 0; i--) {
      var r = state.rooms[i];
      var list = drawOrder(r.items);
      for (var j = list.length - 1; j >= 0; j--) {
        var it = list[j];
        if (hitItemPt(it, wx - r.x, wy - r.y)) return { room: r, item: it };
      }
    }
    return null;
  }
  function hitItemPt(it, px, py) {
    var rot = normDeg(it.rot);
    if (rot % 90 === 0) return px >= it.x && px <= it.x + it.w && py >= it.y && py <= it.y + it.h;
    var cx = it.x + it.w / 2, cy = it.y + it.h / 2;
    var a = -rot * Math.PI / 180, ca = Math.cos(a), sa = Math.sin(a);
    var dx = px - cx, dy = py - cy;
    var rx = cx + dx * ca - dy * sa, ry = cy + dx * sa + dy * ca;
    return rx >= it.x && rx <= it.x + it.w && ry >= it.y && ry <= it.y + it.h;
  }
  function hitRoom(wx, wy) {
    for (var i = state.rooms.length - 1; i >= 0; i--) {
      var r = state.rooms[i];
      if (wx >= r.x && wx <= r.x + r.w && wy >= r.y && wy <= r.y + r.h) return r;
    }
    return null;
  }

  canvas.addEventListener('pointerdown', function (e) {
    canvas.setPointerCapture(e.pointerId);
    var p = localPoint(e);
    pointers[e.pointerId] = p;
    var ids = Object.keys(pointers);
    if (ids.length === 2) {
      var a = pointers[ids[0]], b = pointers[ids[1]];
      gesture = { type: 'pinch', d0: Math.hypot(a.x - b.x, a.y - b.y), z0: cam.zoom };
      return;
    }
    if (ids.length > 2) return;

    var wx = toWorldX(p.x), wy = toWorldY(p.y);

    if (ui.ghost) {
      gesture = { type: 'ghost', sx: p.x, sy: p.y, moved: true };
      ui.ghost.x = toWorldX(p.x);
      ui.ghost.y = toWorldY(p.y);
      drawPlan();
      return;
    }

    // مفيش أوضاع: اللي بتلمسه بيتسحب على طول
    var tg = tagHit(p.x, p.y);
    if (tg) {
      select({ type: 'room', id: tg.id });
      pushHistory();
      gesture = { type: 'dragRoom', room: tg, dx: wx - tg.x, dy: wy - tg.y, moved: false, sx: p.x, sy: p.y,
        ox: tg.x, oy: tg.y, attached: roomAttach(tg) };
      return;
    }
    var eop = hitOpening(wx, wy);
    if (eop) {
      pushHistory();
      gesture = { type: 'dragOpening', op: eop, moved: false, sx: p.x, sy: p.y };
      return;
    }
    var ecol = hitCol(wx, wy);
    if (ecol) {
      pushHistory();
      gesture = { type: 'dragColumn', col: ecol, moved: false, sx: p.x, sy: p.y };
      return;
    }
    var hit = hitItem(wx, wy);
    if (hit) {
      select({ type: 'item', id: hit.item.id, roomId: hit.room.id });
      pushHistory();
      gesture = { type: 'dragItem', room: hit.room, item: hit.item, dx: wx - (hit.room.x + hit.item.x), dy: wy - (hit.room.y + hit.item.y), moved: false, sx: p.x, sy: p.y };
      return;
    }
    var hw = hitWall(wx, wy);
    if (hw) {
      var wr = wallRoom(hw);
      if (wr) {
        select({ type: 'room', id: wr.id });
        pushHistory();
        gesture = { type: 'dragRoom', room: wr, dx: wx - wr.x, dy: wy - wr.y, moved: false, sx: p.x, sy: p.y,
          ox: wr.x, oy: wr.y, attached: roomAttach(wr), wall: hw };
        return;
      }
      gesture = { type: 'wallTap', wall: hw, moved: false, sx: p.x, sy: p.y };
      return;
    }
    // أي حتة جوه الأوضة (أرضية أو حيطة) بتحرّكها على طول
    var r2 = hitRoom(wx, wy);
    if (r2) {
      select({ type: 'room', id: r2.id });
      pushHistory();
      gesture = { type: 'dragRoom', room: r2, dx: wx - r2.x, dy: wy - r2.y, moved: false, sx: p.x, sy: p.y,
        ox: r2.x, oy: r2.y, attached: roomAttach(r2) };
      return;
    }
    select(null);
    gesture = { type: 'pan', x: p.x, y: p.y, moved: false };
  });

  canvas.addEventListener('pointermove', function (e) {
    if (!pointers[e.pointerId]) return;
    pointers[e.pointerId] = localPoint(e);
    var ids = Object.keys(pointers);

    if (gesture && gesture.type === 'pinch' && ids.length >= 2) {
      var a = pointers[ids[0]], b = pointers[ids[1]];
      var d = Math.hypot(a.x - b.x, a.y - b.y);
      if (gesture.d0 > 0 && d > 1) {
        var mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2;
        var anchor = { x: (mx - view.ox) / view.s, y: (my - view.oy) / view.s };
        cam.zoom = Math.max(ZMIN, Math.min(ZMAX, gesture.z0 * (d / gesture.d0)));
        var nv = computeView();
        cam.panX += mx - (nv.ox + anchor.x * nv.s);
        cam.panY += my - (nv.oy + anchor.y * nv.s);
        view = computeView();
        drawPlan();
      }
      return;
    }

    var p = pointers[e.pointerId];
    if (!gesture) return;

    if (gesture.type === 'dragItem') {
      if (!gesture.moved && Math.hypot(p.x - gesture.sx, p.y - gesture.sy) < 4) return;
      gesture.moved = true;
      var r = gesture.room, it = gesture.item;
      it.x = toWorldX(p.x) - gesture.dx - r.x;
      it.y = toWorldY(p.y) - gesture.dy - r.y;
      snapItem(it, r);
      drawPlan();
    } else if (gesture.type === 'dragRoom') {
      if (!gesture.moved && Math.hypot(p.x - gesture.sx, p.y - gesture.sy) < 4) return;
      gesture.moved = true;
      var rm = gesture.room;
      rm.x = toWorldX(p.x) - gesture.dx;
      rm.y = toWorldY(p.y) - gesture.dy;
      snapRoom(rm);
      applyAttached(gesture.attached, rm.x - gesture.ox, rm.y - gesture.oy);
      drawPlan();
    } else if (gesture.type === 'ghost') {
      if (ui.ghost) {
        ui.ghost.x = toWorldX(p.x);
        ui.ghost.y = toWorldY(p.y);
        drawPlan();
      }
    } else if (gesture.type === 'dragOpening') {
      if (!gesture.moved && Math.hypot(p.x - gesture.sx, p.y - gesture.sy) < 4) return;
      gesture.moved = true;
      moveOpening(gesture.op, toWorldX(p.x), toWorldY(p.y));
      drawPlan();
    } else if (gesture.type === 'dragColumn') {
      if (!gesture.moved && Math.hypot(p.x - gesture.sx, p.y - gesture.sy) < 4) return;
      gesture.moved = true;
      var gc = gesture.col;
      var stepC = snapOn ? 10 : 5;
      gc.x = Math.round(toWorldX(p.x) / stepC) * stepC;
      gc.y = Math.round(toWorldY(p.y) / stepC) * stepC;
      drawPlan();
    } else if (gesture.type === 'drawWall') {
      var wx2 = toWorldX(p.x), wy2 = toWorldY(p.y);
      if (Math.abs(wx2 - gesture.x0) >= Math.abs(wy2 - gesture.y0)) {
        gesture.x1 = snapW(wx2); gesture.y1 = gesture.y0;
      } else {
        gesture.x1 = gesture.x0; gesture.y1 = snapW(wy2);
      }
      if (Math.hypot(gesture.x1 - gesture.x0, gesture.y1 - gesture.y0) > 10) gesture.moved = true;
      drawPlan();
    } else if (gesture.type === 'pan') {
      var dx = p.x - gesture.x, dy = p.y - gesture.y;
      if (Math.abs(dx) + Math.abs(dy) > 2) gesture.moved = true;
      cam.panX += dx; cam.panY += dy;
      gesture.x = p.x; gesture.y = p.y;
      view = computeView();
      drawPlan();
    }
  });

  function endPointer(e) {
    delete pointers[e.pointerId];
    var ids = Object.keys(pointers);
    if (ids.length < 2 && gesture && gesture.type === 'pinch') {
      var rest = ids.length ? pointers[ids[0]] : { x: 0, y: 0 };
      gesture = { type: 'pan', x: rest.x, y: rest.y, moved: true };
      return;
    }
    if (ids.length === 0) {
      if (gesture && gesture.type === 'drawWall') {
        var gw = gesture;
        var gl = Math.hypot(gw.x1 - gw.x0, gw.y1 - gw.y0);
        if (gl < 30) { gw.x1 = gw.x0 + 200; gw.y1 = gw.y0; }
        gesture = null;
        drawPlan();
        openStDialog('wall', { x1: gw.x0, y1: gw.y0, x2: gw.x1, y2: gw.y1, t: ST_T });
        return;
      }
      if (gesture && gesture.type === 'ghost') {
        gesture = null;
        if (ui.ghost) commitGhost({ x: ui.ghost.x, y: ui.ghost.y });
        return;
      }
      if (gesture && gesture.type === 'wallTap') {
        var wt = gesture;
        gesture = null;
        if (!wt.moved) openStDialog('wall', wt.wall);
        return;
      }
      if (gesture && (gesture.type === 'dragOpening' || gesture.type === 'dragColumn')) {
        var gg = gesture;
        gesture = null;
        if (gg.moved) {
          save();
          drawPlan();
          toast(gg.type === 'dragOpening' ? 'الفتحة اتحركت' : 'العمود اتحرك');
        } else if (gg.type === 'dragOpening') {
          openStDialog(gg.op.kind, gg.op);
        } else {
          openStDialog('column', gg.col);
        }
        return;
      }
      if (gesture && gesture.type === 'dragRoom' && !gesture.moved && gesture.wall) {
        var gw2 = gesture;
        gesture = null;
        openStDialog('wall', gw2.wall);
        return;
      }
      if (gesture && (gesture.type === 'dragItem' || gesture.type === 'dragRoom') && gesture.moved) {
        if (gesture.type === 'dragItem' && snapChairToTable(gesture.item, gesture.room)) drawPlan();
        save();
        drawPlan();
      }
      if (gesture && gesture.type === 'pan' && !gesture.moved) select(null);
      gesture = null;
    }
  }
  canvas.addEventListener('pointerup', endPointer);
  canvas.addEventListener('pointercancel', endPointer);
  canvas.addEventListener('wheel', function (e) {
    e.preventDefault();
    var p = localPoint(e);
    zoomAt(p.x, p.y, e.deltaY < 0 ? 1.12 : 0.9);
    drawPlan();
  }, { passive: false });

  function snapItem(it, r) {
    var G = 5;
    var freeRot = (normDeg(it.rot) % 90) !== 0;
    if (!snapOn || freeRot) {
      it.x = Math.max(0, Math.min(Math.max(0, r.w - it.w), it.x));
      it.y = Math.max(0, Math.min(Math.max(0, r.h - it.h), it.y));
      return;
    }
    if (it.x < SNAP) it.x = 0;
    else if (it.x + it.w > r.w - SNAP) it.x = r.w - it.w;
    else it.x = Math.round(it.x / G) * G;

    if (it.y < SNAP) it.y = 0;
    else if (it.y + it.h > r.h - SNAP) it.y = r.h - it.h;
    else it.y = Math.round(it.y / G) * G;

    it.x = Math.max(0, Math.min(Math.max(0, r.w - it.w), it.x));
    it.y = Math.max(0, Math.min(Math.max(0, r.h - it.h), it.y));
  }

  function famOf(it) { return (BY_KEY[it.k] || {}).fam || ''; }
  function isChairItem(it) { return famOf(it) === 'chair'; }
  function isTableItem(it) {
    var f = famOf(it);
    return f === 'dtable' || f === 'table' || f === 'desk';
  }
  function clampNum(v, lo, hi) { return Math.max(lo, Math.min(hi, v)); }

  /* لما تسيب كرسي جنب ترابيزة، يلزق في الحافة ويقابلها */
  function snapChairToTable(it, r) {
    if (!isChairItem(it)) return false;
    var cx = it.x + it.w / 2, cy = it.y + it.h / 2, best = null, bd = 1e9;
    r.items.forEach(function (t) {
      if (t.id === it.id || !isTableItem(t)) return;
      var dx = Math.max(t.x - cx, 0, cx - (t.x + t.w));
      var dy = Math.max(t.y - cy, 0, cy - (t.y + t.h));
      var d = Math.sqrt(dx * dx + dy * dy);
      if (d < bd) { bd = d; best = t; }
    });
    if (!best || bd > 70) return false;
    var gap = 2;
    var leftGap = Math.abs(cx - best.x), rightGap = Math.abs((best.x + best.w) - cx);
    var topGap = Math.abs(cy - best.y), botGap = Math.abs((best.y + best.h) - cy);
    var mn = Math.min(leftGap, rightGap, topGap, botGap);
    if (mn === topGap) {
      it.rot = 0;
      it.x = clampNum(cx - it.w / 2, best.x, best.x + best.w - it.w);
      it.y = best.y - it.h - gap;
    } else if (mn === botGap) {
      it.rot = 180;
      it.x = clampNum(cx - it.w / 2, best.x, best.x + best.w - it.w);
      it.y = best.y + best.h + gap;
    } else if (mn === leftGap) {
      it.rot = 270;
      it.y = clampNum(cy - it.h / 2, best.y, best.y + best.h - it.h);
      it.x = best.x - it.w - gap;
    } else {
      it.rot = 90;
      it.y = clampNum(cy - it.h / 2, best.y, best.y + best.h - it.h);
      it.x = best.x + best.w + gap;
    }
    snapItem(it, r);
    return true;
  }

  /* كراسي حوالين الترابيزة بضغطة */
  function chairsAround(it, r) {
    var lib = BY_KEY[it.k] || {};
    var count = lib.chairs || 4;
    var proto = BY_KEY['ch_dine'];
    var cw = proto.w, chh = proto.h;
    var gap = 3;
    var maxLong = Math.max(1, Math.floor((it.w - 10) / (cw + 8)));
    var maxShort = Math.max(0, Math.floor((it.h - 10) / (chh + 8)));
    var long = Math.min(count >= 6 ? 2 : Math.max(1, Math.ceil(count / 2)), maxLong);
    var short = Math.min(count >= 6 ? Math.max(1, Math.round((count - 4) / 2)) : 0, maxShort);
    var made = 0, skipped = 0;

    function put(cx, cy, rot) {
      var x = Math.round(cx - cw / 2), y = Math.round(cy - chh / 2);
      if (x < 0 || y < 0 || x + cw > r.w || y + chh > r.h) { skipped++; return; }
      for (var q = 0; q < r.items.length; q++) {
        var o = r.items[q];
        if (o.id === it.id) continue;
        if (x < o.x + o.w - 1 && x + cw > o.x + 1 && y < o.y + o.h - 1 && y + chh > o.y + 1) { skipped++; return; }
      }
      r.items.push({ id: uid('i'), k: proto.k, name: proto.n, x: x, y: y, w: cw, h: chh, rot: rot });
      made++;
    }

    var i, cx;
    for (i = 0; i < long; i++) {
      cx = it.x + it.w * (i + 1) / (long + 1);
      put(cx, it.y - chh / 2 - gap, 0);
      put(cx, it.y + it.h + chh / 2 + gap, 180);
    }
    if (short) {
      for (i = 0; i < short; i++) {
        var cy = it.y + it.h * (i + 1) / (short + 1);
        put(it.x - cw / 2 - gap, cy, 270);
        put(it.x + it.w + cw / 2 + gap, cy, 90);
      }
    }
    if (made) { it.realChairs = true; save(); drawPlan(); }
    return { made: made, skipped: skipped };
  }

  function snapRoom(r) {
    var G = 10;
    r.x = Math.round(r.x / G) * G;
    r.y = Math.round(r.y / G) * G;
    var T = 25;
    state.rooms.forEach(function (o) {
      if (o === r) return;
      if (Math.abs(r.x - (o.x + o.w)) < T) r.x = o.x + o.w;
      if (Math.abs((r.x + r.w) - o.x) < T) r.x = o.x - r.w;
      if (Math.abs(r.y - o.y) < T) r.y = o.y;
      if (Math.abs((r.y + r.h) - (o.y + o.h)) < T) r.y = o.y + o.h - r.h;
    });
  }

  /* ---------------- الاختيار ---------------- */
  function select(sel) {
    ui.sel = sel;
    updateSelBar();
    drawPlan();
  }
  function selItem() {
    if (!ui.sel || ui.sel.type !== 'item') return null;
    var r = roomById(ui.sel.roomId);
    if (!r) return null;
    for (var i = 0; i < r.items.length; i++) if (r.items[i].id === ui.sel.id) return r.items[i];
    return null;
  }

  function updateSelBar() {
    var bar = $('selbar');
    if (!ui.sel) { bar.hidden = true; document.body.classList.remove('has-sel'); return; }
    bar.hidden = false;
    document.body.classList.add('has-sel');

    if (ui.sel.type === 'item') {
      var it = selItem();
      if (!it) { bar.hidden = true; return; }
      $('sel-name').textContent = it.name;
      $('sel-dims').textContent = fmt(it.w) + ' × ' + fmt(it.h) + ' سم';
      $('sel-item-actions').hidden = false;
      $('sel-room-actions').hidden = true;
      var famT = famOf(it);
      var isT = famT === 'dtable' || famT === 'desk';
      $('btn-chairs').hidden = !isT;
      $('btn-wider').hidden = isT;
      $('btn-narrower').hidden = isT;
    } else {
      var r = roomById(ui.sel.id);
      if (!r) { bar.hidden = true; return; }
      $('sel-name').textContent = r.name;
      $('sel-dims').textContent = fmt(r.w / 100) + ' × ' + fmt(r.h / 100) + ' م · ' + fmt(area(r)) + ' م²';
      $('sel-item-actions').hidden = true;
      $('sel-room-actions').hidden = false;
    }
  }

  /* ---------------- الزاوية / النسخ / تحذير التراكب ---------------- */
  function setItemAngle(it, r, a) {
    var cx = it.x + it.w / 2, cy = it.y + it.h / 2;
    var cur = normDeg(it.rot);
    var na = normDeg(a);
    if (na % 90 === 0) {
      var wantSwap = (Math.round(na / 90) % 2) === 1;
      var hasSwap = (cur % 90 === 0) && ((Math.round(cur / 90) % 2) === 1);
      if (wantSwap !== hasSwap) { var t = it.w; it.w = it.h; it.h = t; }
    }
    it.rot = na;
    it.x = cx - it.w / 2;
    it.y = cy - it.h / 2;
    if (r) snapItem(it, r);
  }
  function duplicateItem() {
    var it = selItem(); if (!it) return;
    var r = roomById(ui.sel.roomId); if (!r) return;
    pushHistory();
    var c = JSON.parse(JSON.stringify(it));
    c.id = uid('i');
    var pos = findSpot(r, c.w, c.h);
    c.x = Math.max(0, Math.min(r.w - c.w, pos.x));
    c.y = Math.max(0, Math.min(r.h - c.h, pos.y));
    r.items.push(c);
    select({ type: 'item', id: c.id, roomId: r.id });
    save(); drawPlan();
    toast('اتعملت نسخة من ' + c.name);
  }
  var problems = { ids: {}, n: 0, msg: '' };
  function absBox(r, it) { return { x: r.x + it.x, y: r.y + it.y, w: it.w, h: it.h, rot: it.rot || 0 }; }
  function obbCorners(b) {
    var cx = b.x + b.w / 2, cy = b.y + b.h / 2;
    var a = normDeg(b.rot) * Math.PI / 180, ca = Math.cos(a), sa = Math.sin(a);
    var hw = b.w / 2, hh = b.h / 2;
    return [[-hw, -hh], [hw, -hh], [hw, hh], [-hw, hh]].map(function (p) {
      return { x: cx + p[0] * ca - p[1] * sa, y: cy + p[0] * sa + p[1] * ca };
    });
  }
  function obbHit(a, b) {
    var ca = obbCorners(a), cb = obbCorners(b), axes = [];
    [ca, cb].forEach(function (c) {
      for (var i = 0; i < 4; i++) {
        var p = c[i], q = c[(i + 1) % 4];
        var dx = q.x - p.x, dy = q.y - p.y, l = Math.hypot(dx, dy) || 1;
        axes.push({ x: -dy / l, y: dx / l });
      }
    });
    for (var k = 0; k < axes.length; k++) {
      var amin = 1e9, amax = -1e9, bmin = 1e9, bmax = -1e9;
      for (var i2 = 0; i2 < 4; i2++) {
        var pa = ca[i2].x * axes[k].x + ca[i2].y * axes[k].y;
        var pb = cb[i2].x * axes[k].x + cb[i2].y * axes[k].y;
        if (pa < amin) amin = pa;
        if (pa > amax) amax = pa;
        if (pb < bmin) bmin = pb;
        if (pb > bmax) bmax = pb;
      }
      if (amax <= bmin + 0.5 || bmax <= amin + 0.5) return false;
    }
    return true;
  }
  function segRect(x1, y1, x2, y2, rx, ry, rw, rh) {
    var t0 = 0, t1 = 1, dx = x2 - x1, dy = y2 - y1;
    var p = [-dx, dx, -dy, dy];
    var q = [x1 - rx, rx + rw - x1, y1 - ry, ry + rh - y1];
    for (var i = 0; i < 4; i++) {
      if (p[i] === 0) { if (q[i] < 0) return false; }
      else {
        var t = q[i] / p[i];
        if (p[i] < 0) { if (t > t1) return false; if (t > t0) t0 = t; }
        else { if (t < t0) return false; if (t < t1) t1 = t; }
      }
    }
    return true;
  }
  function computeProblems() {
    var ids = {}, list = [], all = [];
    state.rooms.forEach(function (r) { (r.items || []).forEach(function (it) { all.push({ r: r, it: it }); }); });
    for (var i = 0; i < all.length; i++) {
      for (var j = i + 1; j < all.length; j++) {
        var A = all[i], B = all[j];
        if (isRug(A.it) || isRug(B.it)) continue;
        if (obbHit(absBox(A.r, A.it), absBox(B.r, B.it))) {
          ids[A.it.id] = 1; ids[B.it.id] = 1;
          list.push(A.it.name + ' فوق ' + B.it.name);
        }
      }
    }
    var walls = wallsArr(), cols = colsArr();
    all.forEach(function (o) {
      if (isRug(o.it)) return;
      var b = absBox(o.r, o.it), hitW = false;
      walls.forEach(function (w) {
        if (hitW) return;
        var t = (w.t || ST_T) / 2;
        if (segRect(w.x1, w.y1, w.x2, w.y2, b.x - t, b.y - t, b.w + t * 2, b.h + t * 2)) hitW = true;
      });
      cols.forEach(function (c) {
        if (hitW) return;
        var rr = (c.d || 30) / 2;
        var nx = Math.max(b.x, Math.min(c.x, b.x + b.w));
        var ny = Math.max(b.y, Math.min(c.y, b.y + b.h));
        if (Math.hypot(c.x - nx, c.y - ny) < rr) hitW = true;
      });
      if (hitW) { ids[o.it.id] = 1; list.push(o.it.name + ' على الحيطة'); }
    });
    problems = { ids: ids, n: list.length, msg: list[0] || '' };
    return problems;
  }
  function drawProblemMarks() {
    state.rooms.forEach(function (r) {
      (r.items || []).forEach(function (it) {
        if (!problems.ids[it.id]) return;
        var c = obbCorners(absBox(r, it)).map(function (p) { return { x: toScreenX(p.x), y: toScreenY(p.y) }; });
        ctx.save();
        ctx.setLineDash([5, 4]);
        ctx.strokeStyle = '#c0472c';
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        c.forEach(function (p, k) { if (k === 0) ctx.moveTo(p.x, p.y); else ctx.lineTo(p.x, p.y); });
        ctx.closePath();
        ctx.stroke();
        ctx.restore();
      });
    });
  }
  function updateWarnBar() {
    var el = $('warn');
    if (!el) return;
    if (!problems.n) { el.hidden = true; return; }
    el.hidden = false;
    el.textContent = '⚠ ' + problems.msg + (problems.n > 1 ? '  (+' + (problems.n - 1) + ' كمان)' : '');
  }

  /* ---------------- الأدوار ---------------- */
  function renderFloors() {
    var strip = $('floor-strip');
    if (!strip) return;
    strip.innerHTML = '';
    state.floors.forEach(function (f, i) {
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'floor-chip' + (i === state.active ? ' on' : '');
      b.appendChild(document.createTextNode(f.name));
      if (i === state.active) {
        var pen = document.createElement('span');
        pen.className = 'pen';
        pen.textContent = '✎';
        b.appendChild(pen);
      }
      b.addEventListener('click', function () {
        if (i === state.active) { openFloorDialog('edit'); return; }
        switchFloor(i);
      });
      strip.appendChild(b);
    });
    var add = document.createElement('button');
    add.type = 'button';
    add.className = 'floor-chip add';
    add.textContent = '+ دور';
    add.addEventListener('click', function () { openFloorDialog('new'); });
    strip.appendChild(add);
    var on = strip.querySelector('.floor-chip.on');
    if (on) setTimeout(function () { on.scrollIntoView({ inline: 'center', block: 'nearest' }); }, 30);
  }
  function switchFloor(i) {
    if (i === state.active || !state.floors[i]) return;
    state.floors[state.active].rooms = state.rooms;
    state.active = i;
    state.rooms = state.floors[i].rooms;
    ui.sel = null;
    updateSelBar();
    fitView();
    renderFloors();
    drawPlan();
    save();
  }

  var floorMode = 'new';
  function openFloorDialog(mode) {
    floorMode = mode;
    var f = mode === 'edit' ? state.floors[state.active] : null;
    $('floor-dialog-title').textContent = mode === 'edit' ? 'تعديل الدور' : 'دور جديد';
    $('floor-name').value = f ? f.name : (FLOOR_NAMES[state.floors.length] || ('دور ' + (state.floors.length + 1)));
    $('floor-copy').checked = false;
    $('floor-copy-wrap').hidden = mode === 'edit';
    $('btn-floor-delete').hidden = !(mode === 'edit' && state.floors.length > 1);
    $('btn-floor-dup').hidden = mode !== 'edit';
    $('floor-error').hidden = true;
    $('floor-backdrop').hidden = false;
    $('floor-dialog').hidden = false;
    setTimeout(function () { if (mode === 'new') $('floor-name').focus(); }, 80);
  }
  function closeFloorDialog() {
    $('floor-backdrop').hidden = true;
    $('floor-dialog').hidden = true;
  }
  function saveFloorDialog() {
    pushHistory();
    var name = $('floor-name').value.trim() || 'دور';
    if (floorMode === 'edit') {
      state.floors[state.active].name = name;
      closeFloorDialog();
      renderFloors();
      save();
      toast('اسم الدور بقى ' + name);
      return;
    }
    state.floors[state.active].rooms = state.rooms;
    var rooms = [];
    if ($('floor-copy').checked) {
      rooms = JSON.parse(JSON.stringify(state.rooms));
      rooms.forEach(function (r) {
        r.id = uid('r');
        (r.items || []).forEach(function (it) { it.id = uid('i'); });
      });
    }
    var f = { id: uid('f'), name: name, rooms: rooms };
    state.floors.splice(state.active + 1, 0, f);
    state.active = state.floors.indexOf(f);
    state.rooms = f.rooms;
    ui.sel = null;
    updateSelBar();
    fitView();
    closeFloorDialog();
    renderFloors();
    drawPlan();
    save();
    toast('اتضاف ' + name);
  }
  function copyFloor() {
    var f = state.floors[state.active];
    state.floors[state.active].rooms = state.rooms;
    pushHistory();
    var nf = JSON.parse(JSON.stringify({ rooms: f.rooms || [], walls: f.walls || [], openings: f.openings || [], columns: f.columns || [] }));
    nf.id = uid('f');
    nf.name = 'نسخ ' + f.name;
    (nf.rooms || []).forEach(function (r) { r.id = uid('r'); (r.items || []).forEach(function (it) { it.id = uid('i'); }); });
    (nf.walls || []).forEach(function (w) { w.id = uid('w'); });
    (nf.openings || []).forEach(function (o) { o.id = uid('o'); });
    (nf.columns || []).forEach(function (c) { c.id = uid('c'); });
    state.floors.splice(state.active + 1, 0, nf);
    state.active = state.floors.indexOf(nf);
    state.rooms = nf.rooms;
    ui.sel = null;
    updateSelBar();
    closeFloorDialog();
    renderFloors();
    drawPlan();
    save();
    toast('اتنسخ الدور باسم ' + nf.name);
  }
  function deleteFloor() {
    if (state.floors.length < 2) return;
    pushHistory();
    var nm = state.floors[state.active].name;
    state.floors.splice(state.active, 1);
    state.active = Math.max(0, state.active - 1);
    state.rooms = state.floors[state.active].rooms;
    ui.sel = null;
    updateSelBar();
    closeFloorDialog();
    renderFloors();
    drawPlan();
    save();
    toast('اتشال ' + nm);
  }

  /* ---------------- التوليد التلقائي ---------------- */

  /* ---------------- فهم المطلوب المكتوب بالعربي ---------------- */
  var lastBrief = null, lastExtrasPlaced = [];
  var AR_NUM = {
    'واحد':1,'واحده':1,'اتنين':2,'اثنين':2,'اتنتين':2,'تلاته':3,'ثلاثه':3,'تلات':3,'ثلاث':3,
    'اربعه':4,'اربع':4,'خمسه':5,'خمس':5,'سته':6,'ست':6,'سبعه':7,'سبع':7,
    'تمانيه':8,'ثمانيه':8,'تمن':8,'تسعه':9,'تسع':9,'عشره':10,'عشر':10,
    'عشرين':20,'تلاتين':30,'ثلاثين':30,'اربعين':40,'خمسين':50,'ستين':60,
    'سبعين':70,'تمانين':80,'ثمانين':80,'تسعين':90,'مئه':100,'ميه':100,'مايه':100
  };
  var AR_TENS = { 'عشرين':20,'تلاتين':30,'ثلاثين':30,'اربعين':40,'خمسين':50,'ستين':60,
                  'سبعين':70,'تمانين':80,'ثمانين':80,'تسعين':90 };

  function normAr(s) {
    s = String(s || '');
    s = s.replace(/[\u0660-\u0669]/g, function (c) { return String(c.charCodeAt(0) - 0x0660); });
    s = s.replace(/[\u06F0-\u06F9]/g, function (c) { return String(c.charCodeAt(0) - 0x06F0); });
    s = s.replace(/[\u064B-\u0652\u0640]/g, '');
    s = s.replace(/[أإآٱ]/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه').replace(/ؤ/g, 'و').replace(/ئ/g, 'ي');
    s = s.replace(/[،,.!؟?؛:()\[\]{}"'«»\/\\\-]/g, ' ');
    return s.replace(/\s+/g, ' ').trim();
  }

  function briefNums(tk) {
    var out = [];
    for (var i = 0; i < tk.length; i++) {
      var t = tk[i], prev = tk[i - 1] || '';
      if (/^\d+$/.test(t)) { out.push({ i: i, v: parseInt(t, 10) }); continue; }
      var bare = t.replace(/^و/, '');
      if (AR_TENS[t] || AR_TENS[bare]) {
        var tens = AR_TENS[t] || AR_TENS[bare];
        var unit = AR_NUM[prev];
        if (unit && unit < 10) out.push({ i: i, v: unit + tens });
        else out.push({ i: i, v: tens });
        continue;
      }
      if (AR_NUM[t] && !AR_TENS[t]) out.push({ i: i, v: AR_NUM[t] });
    }
    return out;
  }

  function bestNum(tk, nums, words, span) {
    var best = null;
    for (var i = 0; i < tk.length; i++) {
      var w = tk[i], bare = w.replace(/^(و|ف)/, '').replace(/^(بال|كال|لل|ال)/, '');
      if (words.indexOf(w) < 0 && words.indexOf(bare) < 0) continue;
      for (var j = 0; j < nums.length; j++) {
        var d = Math.abs(nums[j].i - i);
        if (d <= (span || 2) && (!best || d < best.d)) best = { d: d, v: nums[j].v };
      }
    }
    return best ? best.v : null;
  }

  function briefNear(nums, idx, span) {
    var best = null;
    for (var i = 0; i < nums.length; i++) {
      var d = Math.abs(nums[i].i - idx);
      if (d <= (span || 3) && (!best || d < best.d)) best = { d: d, v: nums[i].v };
    }
    return best ? best.v : null;
  }

  function briefKind(raw) {
    if (/توك ?شو|توكشو|بلاتوه|استوديو تلفزيوني|استوديو تصوير|برنامج/.test(raw)) return 'tvstudio';
    if (/فيلا|فيله/.test(raw)) return 'villa';
    if (/عماره|ابراج|برج/.test(raw)) return 'tower';
    if (/شقه/.test(raw)) return 'flat';
    if (/مكتب|شركه|اداري/.test(raw)) return 'office';
    if (/استوديو/.test(raw)) return 'studio';
    if (/صاله|ريسبشن|معيشه/.test(raw)) return 'living';
    return null;
  }

  function parseBrief(text) {
    var raw = normAr(text);
    if (!raw) return null;
    var tk = raw.split(' ');
    var nums = briefNums(tk);
    function strip(w) {
      return w.replace(/^(و|ف)/, '').replace(/^(بال|كال|لل|ال)/, '');
    }
    function at(words) {
      for (var i = 0; i < tk.length; i++) {
        var w = tk[i], bare = strip(w);
        if (words.indexOf(w) >= 0 || words.indexOf(bare) >= 0) return i;
      }
      return -1;
    }
    function negated(i) {
      if (i < 0) return false;
      var p1 = tk[i - 1] || '', p2 = tk[i - 2] || '';
      return ['بدون', 'بلا', 'غير'].indexOf(p1) >= 0 || ['بدون', 'بلا'].indexOf(p2) >= 0;
    }
    function flag(words) {
      var i = at(words);
      if (i < 0) return null;
      return !negated(i);
    }
    var kind = briefKind(raw);
    var spec = { kind: kind };
    var DUAL = { 'حمامتين': 'baths', 'حمامين': 'baths', 'اوضتين': 'beds', 'غرفتين': 'beds',
                 'دورين': 'floors', 'كاميرتين': 'cams', 'كامرتين': 'cams', 'مكتبين': 'offices' };
    var dual = {};
    tk.forEach(function (w) { var b = strip(w); if (DUAL[b]) dual[DUAL[b]] = 2; });
    var iAud = at(['جمهور', 'متفرج', 'متفرجين', 'مشاهد', 'مشاهدين', 'حضور', 'مقاعد', 'مقعد', 'سعه']);
    spec.audience = iAud >= 0 ? (bestNum(tk, nums, ['جمهور', 'متفرج', 'متفرجين', 'مشاهد', 'مشاهدين', 'حضور', 'مقاعد', 'مقعد', 'سعه'], 3) || briefNear(nums, iAud, 3)) : null;
    spec.beds = bestNum(tk, nums, ['اوض', 'اوضه', 'اوضتين', 'غرف', 'غرفه', 'غرفتين'], 2) || dual.beds || null;
    spec.baths = bestNum(tk, nums, ['حمام', 'حمامات', 'حمامتين', 'حمامين', 'باثروم'], 2) || dual.baths || null;
    spec.cams = bestNum(tk, nums, ['كاميرا', 'كاميرات', 'كاميره', 'كاميرتين'], 2) || dual.cams || null;
    spec.floors = bestNum(tk, nums, ['دور', 'ادوار', 'طوابق', 'طابق', 'دورين'], 2) || dual.floors || null;
    spec.offices = bestNum(tk, nums, ['مكاتب', 'مكتب', 'مكتبين'], 2) || dual.offices || null;
    spec.meeting = flag(['اجتماعات', 'اجتماع', 'كونفرنس']);
    spec.reception = flag(['استقبال', 'ريسبشن']);
    spec.kitchen = flag(['مطبخ']);
    spec.living = flag(['صاله', 'معيشه', 'انتريه', 'ريسبشن']);
    spec.dining = flag(['سفره', 'دايننج', 'طعام']);
    spec.makeup = flag(['مكياج', 'تجميل']);
    spec.green = flag(['استراحه', 'جرين', 'راحه']);
    spec.desk = flag(['تقديم', 'منصه', 'مسرح', 'ديسك']);
    spec.guests = flag(['ضيوف', 'ضيف']);
    var EXTRAS = [
      { re: /شاش|سكرين/, k: 'screen', n: 'شاشة' },
      { re: /مايك|ميكروفون/, k: 'mic', n: 'مايك' },
      { re: /ترابيز|طرابيز|طاول/, k: 't_round', n: 'ترابيزة' },
      { re: /كنب/, k: 'sofa3', n: 'كنبة' },
      { re: /تكييف/, k: 'ac', n: 'تكييف' },
      { re: /نبات/, k: 'plant_l', n: 'نبات' },
      { re: /سجاد|سجاده/, k: 'rug', n: 'سجادة' },
      { re: /ثلاجه/, k: 'fridge', n: 'ثلاجة' },
      { re: /اضاء|كشاف|سبوت/, k: 'light_stand', n: 'إضاءة' }
    ];
    spec.extras = [];
    EXTRAS.forEach(function (e) { if (e.re.test(raw)) spec.extras.push({ k: e.k, n: e.n }); });
    return spec;
  }

  var KIND_LABEL = { flat: 'شقة', studio: 'استوديو سكن', tvstudio: 'استوديو تلفزيوني',
                     living: 'صالة وريسبشن', office: 'مكتب / شركة', villa: 'فيلا', tower: 'عمارة' };

  function applyBrief() {
    var el = $('gen-brief'), out = $('brief-read');
    if (!el) return null;
    var text = (el.value || '').trim();
    if (!text) { if (out) out.hidden = true; return null; }
    var spec = parseBrief(text);
    if (!spec) { if (out) out.hidden = true; return null; }
    lastBrief = spec;
    var found = [], assumed = [];

    if (spec.kind) { gen.kind = spec.kind; found.push(KIND_LABEL[spec.kind]); }
    else { found.push(KIND_LABEL[gen.kind]); assumed.push('مكانش واضح نوع المكان → افترضت ' + KIND_LABEL[gen.kind]); }

    if (gen.kind === 'tvstudio') {
      if (spec.audience) { gen.audience = Math.max(0, Math.min(300, spec.audience)); found.push('جمهور ' + gen.audience); }
      else { gen.audience = 40; assumed.push('مفيش عدد جمهور → افترضت ٤٠'); found.push('جمهور ٤٠'); }
      if (spec.cams) { gen.cams = Math.max(1, Math.min(3, spec.cams)); found.push(gen.cams + ' كاميرا'); }
      else { gen.cams = 2; assumed.push('مفيش عدد كاميرات → افترضت ٢'); }
      gen.desk = spec.desk === null ? true : spec.desk;
      gen.makeup = spec.makeup === null ? true : spec.makeup;
      gen.green = spec.green === null ? true : spec.green;
      gen.guests = spec.guests === null ? true : spec.guests;
      if (gen.desk) found.push('مكتب تقديم');
      if (gen.makeup) found.push('مكياج');
      if (gen.green) found.push('استراحة ضيوف');
    } else if (gen.kind === 'office') {
      if (spec.offices) { gen.offices = Math.max(1, Math.min(12, spec.offices)); found.push(gen.offices + ' مكاتب'); }
      else { gen.offices = 3; assumed.push('مفيش عدد مكاتب → افترضت ٣'); }
      gen.meeting = spec.meeting === null ? true : spec.meeting;
      gen.reception = spec.reception === null ? true : spec.reception;
      if (gen.meeting) found.push('قاعة اجتماعات');
      if (gen.reception) found.push('استقبال');
    } else if (gen.kind === 'flat' || gen.kind === 'villa' || gen.kind === 'tower') {
      if (spec.beds) { gen.beds = Math.max(1, Math.min(6, spec.beds)); found.push(gen.beds + ' أوض نوم'); }
      else { gen.beds = 3; assumed.push('مفيش عدد أوض → افترضت ٣'); }
      if (spec.baths) { gen.baths = Math.max(1, Math.min(4, spec.baths)); found.push(gen.baths + ' حمام'); }
      else { gen.baths = gen.beds > 2 ? 2 : 1; assumed.push('مفيش عدد حمامات → افترضت ' + gen.baths); }
      gen.kitchen = spec.kitchen === null ? true : spec.kitchen;
      gen.living = spec.living === null ? true : spec.living;
      gen.dining = spec.dining === null ? false : spec.dining;
      if (gen.kitchen) found.push('مطبخ');
      if (gen.living) found.push('صالة');
      if (gen.dining) found.push('سفرة');
      if (gen.kind === 'villa' || gen.kind === 'tower') {
        if (spec.floors) { gen.floors = Math.max(2, Math.min(6, spec.floors)); found.push(gen.floors + ' أدوار'); }
        else { gen.floors = 2; assumed.push('مفيش عدد أدوار → افترضت ٢'); }
      }
    } else if (gen.kind === 'studio' || gen.kind === 'living') {
      found.push('من غير أوض نوم');
    }

    renderGen();
    if (out) {
      out.innerHTML = '';
      var b = document.createElement('b');
      b.textContent = 'فهمت: ';
      out.appendChild(b);
      out.appendChild(document.createTextNode(found.join(' · ')));
      if (assumed.length) {
        var sp = document.createElement('span');
        sp.className = 'brief-assume';
        sp.textContent = 'افترضت: ' + assumed.join(' · ');
        out.appendChild(sp);
      }
      out.hidden = false;
    }
    return spec;
  }
  function at_has(spec, k) { return spec && spec[k] === true; }

  var GEN_KINDS = [
    { k: 'flat',   n: 'شقة' },
    { k: 'studio', n: 'استوديو سكن' },
    { k: 'tvstudio', n: 'استوديو تلفزيوني' },
    { k: 'living', n: 'صالة وريسبشن' },
    { k: 'office', n: 'مكتب / شركة' },
    { k: 'villa',  n: 'فيلا' },
    { k: 'tower',  n: 'عمارة' }
  ];
  var gen = { kind: 'flat', beds: 3, baths: 1, kitchen: true, living: true, dining: false,
              offices: 3, meeting: true, reception: true, floors: 2,
              cams: 2, desk: true, guests: true, makeup: true, green: true, audience: 40 };

  function openGen() { renderGen(); $('gen-backdrop').hidden = false; $('gen-sheet').hidden = false; }
  function closeGen() { $('gen-backdrop').hidden = true; $('gen-sheet').hidden = true; }

  function renderGen() {
    var kbox = $('gen-kinds');
    kbox.innerHTML = '';
    GEN_KINDS.forEach(function (g) {
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'chip' + (gen.kind === g.k ? ' on' : '');
      b.textContent = g.n;
      b.addEventListener('click', function () { gen.kind = g.k; renderGen(); });
      kbox.appendChild(b);
    });
    var box = $('gen-fields');
    box.innerHTML = '';
    function stepper(label, key, min, max, step) {
      var row = document.createElement('div');
      row.className = 'gen-row';
      var sp = document.createElement('span');
      sp.textContent = label;
      var st = document.createElement('div');
      st.className = 'stepper';
      var minus = document.createElement('button'); minus.type = 'button'; minus.textContent = '−';
      var val = document.createElement('b'); val.textContent = gen[key];
      var plus = document.createElement('button'); plus.type = 'button'; plus.textContent = '+';
      var stp = step || 1;
      minus.addEventListener('click', function () { if (gen[key] > min) { gen[key] = Math.max(min, gen[key] - stp); renderGen(); } });
      plus.addEventListener('click', function () { if (gen[key] < max) { gen[key] = Math.min(max, gen[key] + stp); renderGen(); } });
      st.appendChild(minus); st.appendChild(val); st.appendChild(plus);
      row.appendChild(sp); row.appendChild(st);
      box.appendChild(row);
    }
    function toggle(label, key) {
      var row = document.createElement('div');
      row.className = 'gen-row';
      var sp = document.createElement('span');
      sp.textContent = label;
      var cb = document.createElement('input');
      cb.type = 'checkbox'; cb.checked = !!gen[key];
      cb.addEventListener('change', function () { gen[key] = cb.checked; });
      row.appendChild(sp); row.appendChild(cb);
      box.appendChild(row);
    }
    if (gen.kind === 'flat' || gen.kind === 'villa' || gen.kind === 'tower') {
      stepper('أوض نوم', 'beds', 1, 6);
      stepper('حمامات', 'baths', 1, 4);
      toggle('مطبخ', 'kitchen');
      toggle('صالة', 'living');
      toggle('سفرة', 'dining');
    }
    if (gen.kind === 'villa' || gen.kind === 'tower') stepper('عدد الأدوار', 'floors', 2, 6);
    if (gen.kind === 'office') {
      stepper('عدد المكاتب', 'offices', 1, 12);
      toggle('قاعة اجتماعات', 'meeting');
      toggle('ريسبشن', 'reception');
    }
    if (gen.kind === 'tvstudio') {
      stepper('عدد الجمهور', 'audience', 0, 200, 10);
      stepper('عدد الكاميرات', 'cams', 1, 3);
      toggle('مكتب تقديم', 'desk');
      toggle('ركن ضيوف', 'guests');
      toggle('غرفة مكياج', 'makeup');
      toggle('استراحة ضيوف', 'green');
    }
    var note = 'هيتبني تصميم جديد ويستبدل اللي على اللوحة. تقدر تعدّل أي حاجة بعد كده بالإيد.';
    if (gen.kind === 'studio') note = 'استوديو واحد كبير: سرير + كنبة + مطبخ صغير + طاولة + دولاب.';
    if (gen.kind === 'tvstudio') note = 'بلاتوه تصوير بخلفية سايكلوراما وكاميرات وإضاءة + غرفة كنترول منفصلة، ومعاها مكياج واستراحة ضيوف. الجمهور بيتقعد في صفوف قدام مكتب التقديم بممر في النص.';
    if (gen.kind === 'living') note = 'صالة كبيرة + ريسيبشن منفصل، الاتنين مفروشين.';
    if (gen.kind === 'office') note = 'مكاتب فردية + حمام، ولو مفعّل: استقبال وقاعة اجتماعات.';
    if (gen.kind === 'tower') note = 'نفس الدور متكرر على كل الأدوار (زي العمارة).';
    $('gen-note').textContent = note;
  }

  /* --- أدوات التوليد --- */
  function roomSpec(name, kind, wM, hM) {
    return { id: uid('r'), name: name, kind: kind, w: Math.round(wM * 100), h: Math.round(hM * 100), x: 0, y: 0, items: [], auto: true };
  }
  function genFits(r, x, y, w, h) {
    if (x < -0.5 || y < -0.5 || x + w > r.w + 0.5 || y + h > r.h + 0.5) return false;
    for (var i = 0; i < r.items.length; i++) {
      var it = r.items[i];
      if (x < it.x + it.w - 1 && x + w > it.x + 1 && y < it.y + it.h - 1 && y + h > it.y + 1) return false;
    }
    return true;
  }
  function genPut(r, key, x, y, rot, w, h) {
    var f = BY_KEY[key];
    if (!f) return null;
    w = w || f.w; h = h || f.h;
    x = Math.round(x); y = Math.round(y);
    if (!genFits(r, x, y, w, h)) return null;
    var it = { id: uid('i'), k: key, name: f.n, x: x, y: y, w: w, h: h, rot: rot || 0 };
    r.items.push(it);
    return it;
  }

  /* --- قايمة متطلبات كل نوع أوضة + ضمان إنها كلها موجودة --- */
  var ROOM_KIT = {
    bed:      [{ any: ['bed180', 'bed160', 'bed100'], n: 1 }, { any: ['ward3', 'ward2'], n: 1 }, { k: 'night', n: 2 }, { k: 'rug', n: 1 }],
    living:   [{ any: ['sofa3', 'sofa2', 'corner'], n: 1 }, { k: 'coffee', n: 1 }, { k: 'tv', n: 1 }, { k: 'rug', n: 1 }],
    living2:  [{ any: ['sofa3', 'sofa2'], n: 1 }, { k: 'coffee', n: 1 }, { k: 'tv', n: 1 }],
    kitchen:  [{ k: 'counter', n: 1 }, { k: 'stove', n: 1 }, { any: ['sink', 'ksink'], n: 1 }, { k: 'fridge', n: 1 }],
    bath:     [{ k: 'wc', n: 1 }, { k: 'basin', n: 1 }, { any: ['shower', 'bath'], n: 1 }],
    dining:   [{ any: ['dtable6', 'dtable4'], n: 1 }, { k: 'dchair', n: 4 }],
    office:   [{ any: ['desk', 'desksmall'], n: 1 }, { k: 'deskchair', n: 1 }, { k: 'files', n: 1 }, { any: ['bookcase', 'shelf'], n: 1 }],
    meeting:  [{ k: 'meeting', n: 1 }, { any: ['deskchair', 'ch_office'], n: 4 }],
    reception:[{ k: 'reception', n: 1 }, { any: ['lobby', 'sofa2'], n: 1 }],
    studio:   [{ any: ['bed160', 'bed100'], n: 1 }, { any: ['sofa2', 'sofa_bed'], n: 1 }, { any: ['kunit', 'counter'], n: 1 }, { any: ['ward2', 'ward3'], n: 1 }],
    tvstage:  [{ k: 'cyclo', n: 1 }, { any: ['tvdesk', 'desk'], n: 1 }, { any: ['deskchair', 'ch_office'], n: 2 }, { k: 'screen', n: 2 }, { k: 'mic', n: 2 }, { k: 'camera', n: 2 }, { k: 'light_stand', n: 2 }, { any: ['t_round', 'coffee'], n: 1 }],
    control:  [{ k: 'monitors', n: 1 }, { any: ['mixer', 'desk'], n: 1 }, { any: ['deskchair', 'ch_office'], n: 2 }, { any: ['cabinet', 'files'], n: 1 }],
    makeup:   [{ k: 'dresser', n: 1 }, { k: 'mirror', n: 1 }, { any: ['ward2', 'ward3'], n: 1 }, { k: 'basin', n: 1 }],
    green:    [{ any: ['sofa2', 'sofa3'], n: 1 }, { k: 'coffee', n: 1 }, { k: 'tv', n: 1 }, { any: ['plant_l', 'plant_s'], n: 1 }]
  };
  var EXTRA_ROOM = {
    screen: ['tvstage', 'control'], mic: ['tvstage'], light_stand: ['tvstage'], camera: ['tvstage'],
    ac: ['living', 'living2', 'bed', 'tvstage', 'office'], fridge: ['kitchen'],
    sofa3: ['living', 'living2', 'green'], t_round: ['living', 'tvstage', 'green'],
    plant_l: ['living', 'green', 'reception'], rug: ['living', 'bed'],
    bookcase: ['office', 'living']
  };

  function countKey(r, k) { var n = 0; r.items.forEach(function (it) { if (it.k === k) n++; }); return n; }
  function edgeDist(r, x, y, w, h) { return Math.min(x, y, r.w - x - w, r.h - y - h); }
  function autoPlace(r, key) {
    var f = BY_KEY[key];
    if (!f) return null;
    var w = f.w, h = f.h, best = null;
    for (var y = 0; y + h <= r.h; y += 10) {
      for (var x = 0; x + w <= r.w; x += 10) {
        if (!genFits(r, x, y, w, h)) continue;
        var d = edgeDist(r, x, y, w, h);
        if (!best || d < best.d) best = { x: x, y: y, d: d };
      }
    }
    if (!best) return null;
    return genPut(r, key, best.x, best.y, 0, w, h);
  }
  function ensureKit(r) {
    var kit = ROOM_KIT[r.kind];
    if (!kit) return;
    var added = 0, missing = [];
    kit.forEach(function (entry) {
      var keys = entry.any || [entry.k];
      var need = entry.n || 1;
      var have = 0;
      keys.forEach(function (k) { have += countKey(r, k); });
      for (var i = have; i < need; i++) {
        var ok = false;
        for (var j = 0; j < keys.length && !ok; j++) if (autoPlace(r, keys[j])) ok = true;
        if (ok) added++; else missing.push((BY_KEY[keys[0]] || {}).n || keys[0]);
      }
    });
    r.kitAdded = added;
    r.kitMissing = missing;
  }
  function placeExtras(extras, floors) {
    if (!extras || !extras.length) return [];
    var placed = [];
    extras.forEach(function (ex) {
      var target = null, wants = EXTRA_ROOM[ex.k] || [];
      for (var i = 0; i < floors.length && !target; i++) {
        for (var j = 0; j < floors[i].rooms.length; j++) {
          var r = floors[i].rooms[j];
          if (wants.indexOf(r.kind) >= 0) { target = r; break; }
        }
      }
      if (!target) {
        floors.forEach(function (fl) {
          fl.rooms.forEach(function (r) { if (!target || r.w * r.h > target.w * target.h) target = r; });
        });
      }
      if (!target) return;
      if (countKey(target, ex.k) > 0) return;
      if (autoPlace(target, ex.k)) placed.push(ex.n);
    });
    return placed;
  }

  function genLayout(rooms) {
    var CORR = 150;                       // عرض الطرقة (سم)
    var own = [], rest = [];
    rooms.forEach(function (r) { (r.ownRow ? own : rest).push(r); });

    var order = {};
    rest.forEach(function (r, i) { order[r.id] = i; });

    // الأوض على صفين متوازنين (الطرقة بينهم)، أو صف واحد لو فيه بلاتوه لوحده
    var rowA = [], rowB = [], sumA = 0, sumB = 0;
    if (own.length) {
      rowA = rest.slice();
      rowA.forEach(function (r) { sumA += r.w; });
    } else {
      rest.slice().sort(function (a, b) { return b.w - a.w; }).forEach(function (r) {
        if (sumA <= sumB) { rowA.push(r); sumA += r.w; } else { rowB.push(r); sumB += r.w; }
      });
      rowA.sort(function (a, b) { return order[a.id] - order[b.id]; });
      rowB.sort(function (a, b) { return order[a.id] - order[b.id]; });
    }

    var W = 400;
    own.forEach(function (r) { if (r.w > W) W = r.w; });
    if (sumA > W) W = sumA;
    if (sumB > W) W = sumB;

    function stretch(row, sum) {
      if (!row.length || sum <= 0) return;
      var k = W / sum, acc = 0;
      row.forEach(function (r, i) {
        var nw = (i === row.length - 1) ? Math.round(W - acc) : Math.round(r.w * k);
        r.w = Math.max(160, nw);
        acc += r.w;
      });
    }
    stretch(rowA, sumA);
    stretch(rowB, sumB);

    var y = 0;
    own.forEach(function (r) {
      r.x = Math.round((W - r.w) / 2);
      r.y = y;
      y += r.h;
    });

    function placeRow(row, alignBottom) {
      if (!row.length) return 0;
      var maxH = 0;
      row.forEach(function (r) { if (r.h > maxH) maxH = r.h; });
      var x = 0;
      row.forEach(function (r) {
        r.x = x;
        r.y = alignBottom ? (y + maxH - r.h) : y;
        x += r.w;
      });
      y += maxH;
      return maxH;
    }

    var hall = null;
    function addHall() {
      hall = roomSpec('طرقة', 'hall', W / 100, CORR / 100);
      hall.w = W; hall.h = CORR; hall.x = 0; hall.y = y;
      y += CORR;
    }

    if (own.length) {
      if (rowA.length) { addHall(); placeRow(rowA, false); }
    } else {
      placeRow(rowA, true);
      if (rowA.length && rowB.length) addHall();
      placeRow(rowB, false);
    }
    if (hall) rooms.push(hall);
  }

  function furnishBedroom(r, master) {
    var bedW = master ? 180 : 160;
    var bedKey = master ? 'bed180' : 'bed160';
    var it = genPut(r, bedKey, (r.w - bedW) / 2, 0, 0, bedW, 200);
    var headTop = !!it;
    if (!it) it = genPut(r, bedKey, 0, (r.h - bedW) / 2, 270, 200, bedW);
    if (!it) return;
    if (headTop) {
      genPut(r, 'night', it.x - 50, 0, 0);
      genPut(r, 'night', it.x + it.w, 0, 0);
      genPut(r, 'ward3', 0, r.h - 60, 0) || genPut(r, 'ward2', 0, r.h - 60, 0);
      genPut(r, 'dresser', r.w - 45, r.h - 165, 90);
    } else {
      genPut(r, 'night', 0, it.y - 40, 270);
      genPut(r, 'night', 0, it.y + it.h, 270);
      genPut(r, 'ward3', r.w - 180, r.h - 60, 0) || genPut(r, 'ward2', r.w - 120, r.h - 60, 0);
    }
  }
  function furnishLiving(r) {
    genPut(r, 'rug', (r.w - 200) / 2, (r.h - 150) / 2, 0);
    genPut(r, 'sofa3', (r.w - 220) / 2, 0, 0) || genPut(r, 'sofa2', (r.w - 160) / 2, 0, 0);
    genPut(r, 'tv', (r.w - 180) / 2, r.h - 45, 180);
    genPut(r, 'coffee', (r.w - 100) / 2, (r.h - 60) / 2, 0);
    genPut(r, 'armchair', r.w - 90, (r.h - 85) / 2, 90);
    genPut(r, 'side', 0, (r.h - 45) / 2, 270);
    genPut(r, 'console', 0, r.h - 35, 180);
  }
  function furnishKitchen(r) {
    var x = 0;
    ['counter', 'sink', 'stove'].forEach(function (k) {
      var f = BY_KEY[k];
      if (x + f.w <= r.w && genPut(r, k, x, 0, 0)) x += f.w;
    });
    genPut(r, 'fridge', r.w - 70, 0, 0) || genPut(r, 'fridge', r.w - 70, r.h - 70, 180);
  }
  function furnishBath(r) {
    genPut(r, 'bath', 0, 0, 0) || genPut(r, 'shower', 0, 0, 0);
    genPut(r, 'wc', r.w - 40, r.h - 65, 180);
    genPut(r, 'basin', r.w - 60, 0, 0) || genPut(r, 'basin', 0, r.h - 45, 180);
  }
  function furnishDining(r) {
    var t = genPut(r, 'dtable4', (r.w - 120) / 2, (r.h - 80) / 2, 0);
    if (t) chairsAround(t, r);
  }
  function furnishOfficeRoom(r) {
    var d = genPut(r, 'desk', (r.w - 140) / 2, 0, 0);
    if (d) genPut(r, 'deskchair', d.x + 40, 73, 180);
    genPut(r, 'files', r.w - 45, r.h - 50, 180) || genPut(r, 'files', r.w - 45, 0, 0);
    genPut(r, 'bookcase', 0, r.h - 30, 180) || genPut(r, 'bookcase', 0, 0, 0);
  }
  function furnishMeeting(r) {
    var t = genPut(r, 'meeting', (r.w - 240) / 2, (r.h - 110) / 2, 0);
    if (t) chairsAround(t, r);
  }
  function furnishReceptionRoom(r) {
    genPut(r, 'reception', (r.w - 200) / 2, 0, 0) || genPut(r, 'reception', (r.w - 200) / 2, r.h - 80, 180);
    genPut(r, 'lobby', (r.w - 180) / 2, r.h - 85, 180) || genPut(r, 'lobby', 0, (r.h - 85) / 2, 270);
    genPut(r, 'printer', r.w - 60, 0, 0);
  }
  function furnishReceptionLiving(r) {
    genPut(r, 'rug', (r.w - 200) / 2, (r.h - 150) / 2, 0);
    var a = genPut(r, 'sofa3', (r.w - 220) / 2, 0, 0);
    if (!a) genPut(r, 'sofa2', (r.w - 160) / 2, 0, 0);
    genPut(r, 'sofa2', (r.w - 160) / 2, r.h - 90, 180);
    genPut(r, 'coffee', (r.w - 100) / 2, (r.h - 60) / 2, 0);
    genPut(r, 'side', 0, (r.h - 45) / 2, 270);
    genPut(r, 'side', r.w - 45, (r.h - 45) / 2, 90);
    genPut(r, 'armchair', 0, 0, 0);
  }

  function furnishStudio(r) {
    // ركن النوم
    var bed = genPut(r, 'bed160', 0, 0, 0, 160, 200);
    if (bed) genPut(r, 'night', bed.x + bed.w, 0, 0);
    // دولاب صغير
    genPut(r, 'ward2', r.w - 120, 0, 0) || genPut(r, 'ward2', r.w - 120, r.h - 60, 180);
    // ركن الجلوس: كنبة صغيرة + طاولة قصادها
    var sofa = genPut(r, 'sofa2', r.w - 160, r.h - 90, 180) || genPut(r, 'sofa2', r.w - 160, 0, 0);
    if (sofa) genPut(r, 'coffee', sofa.x + 30, sofa.y - 70, 0);
    // مطبخ صغير على حيطة واحدة: رخامة + حوض + بوتاجاز، والثلاجة في الركن
    var kx = 0;
    ['counter', 'sink', 'stove'].forEach(function (k) {
      var f = BY_KEY[k];
      if (kx + f.w <= r.w - 80 && genPut(r, k, kx, r.h - 60, 180)) kx += f.w;
    });
    genPut(r, 'fridge', r.w - 70, r.h - 70, 180);
  }
  /* --- استوديو تلفزيوني --- */
  function furnishTvStage(r) {
    var seats = r.aud || 0;
    // خلفية السايكلوراما على الحيطة العليا
    var cwid = Math.min(500, Math.max(200, r.w - 80));
    genPut(r, 'cyclo', (r.w - cwid) / 2, 0, 0, cwid, 30);
    // مكتب التقديم — المذيع وراه بيبص للجمهور
    var dW = 180, dH = 70;
    var dx = (r.w - dW) / 2;
    var dy = seats ? 110 : Math.round(r.h * .42);
    var desk = gen.desk ? genPut(r, 'tvdesk', dx, dy, 0, dW, dH) : null;
    if (desk) {
      genPut(r, 'deskchair', desk.x + 25, desk.y - 58, 0, 60, 60);
      genPut(r, 'deskchair', desk.x + 95, desk.y - 58, 0, 60, 60);
    }
    // ركن الضيوف جانب مكتب التقديم
    if (gen.guests) {
      if (desk) {
        genPut(r, 'armchair', desk.x - 120, dy, 90, 85, 90);
        genPut(r, 'armchair', desk.x + dW + 35, dy, 270, 85, 90);
      } else {
        genPut(r, 'sofa2', (r.w - 160) / 2, dy, 0);
      }
    }
    // شاشات العرض على الحيطة العليا على جنب السايكلوراما
    genPut(r, 'screen', 15, 36, 0, 120, 22);
    genPut(r, 'screen', r.w - 135, 36, 0, 120, 22);
    // مايكات على جنب مكتب التقديم
    if (desk) {
      genPut(r, 'mic', desk.x - 52, desk.y + 8, 0, 45, 45);
      genPut(r, 'mic', desk.x + dW + 8, desk.y + 8, 0, 45, 45);
    }
    // ترابيزة قدّام الضيوف
    if (gen.guests) genPut(r, 't_round', Math.round((r.w - 80) / 2), dy + 118, 0, 80, 80);
    // صفوف الجمهور قدام المنصة، ممر في النص وممرات على الجنبين
    if (seats > 0) {
      var rows = Math.max(1, r.audRows || 1);
      var perBlock = Math.ceil(Math.ceil(seats / rows) / 2);
      var blockW = perBlock * 55;
      var leftX = 70, rightX = r.w - 70 - blockW;
      var y0 = 260;
      var placed = 0, row, s;
      for (row = 0; row < rows && placed < seats; row++) {
        var y = y0 + row * 90;
        for (s = 0; s < perBlock && placed < seats; s++) {
          if (genPut(r, 'ch_plastic', leftX + s * 55, y, 180, 45, 45)) placed++;
        }
        for (s = 0; s < perBlock && placed < seats; s++) {
          if (genPut(r, 'ch_plastic', rightX + s * 55, y, 180, 45, 45)) placed++;
        }
      }
      r.audPlaced = placed;
    }
    // الكاميرات
    var n = Math.max(1, gen.cams || 2);
    if (seats > 0) {
      genPut(r, 'camera', 25, dy - 60, 0, 70, 70);
      genPut(r, 'camera', r.w - 95, dy - 60, 0, 70, 70);
      if (n > 2) genPut(r, 'camera', Math.round(r.w / 2) - 35, r.h - 90, 0, 70, 70);
    } else {
      var cy = r.h - 90;
      for (var i = 0; i < n; i++) {
        var cx = Math.round(r.w * (i + 1) / (n + 1) - 35);
        genPut(r, 'camera', cx, cy, 0, 70, 70);
      }
    }
    // كشافات الإضاءة جنب المنصة
    [[15, 30], [r.w - 75, 30], [15, 190], [r.w - 75, 190]].forEach(function (pt) {
      genPut(r, 'light_stand', pt[0], pt[1], 0, 60, 60);
    });
  }
  function furnishControl(r) {
    genPut(r, 'monitors', (r.w - 180) / 2, 0, 0);
    var my = Math.round(Math.max(110, r.h * .42));
    var mx = (r.w - 200) / 2;
    var m = genPut(r, 'mixer', mx, my, 0);
    if (m) {
      genPut(r, 'deskchair', m.x + 25, m.y - 62, 0, 60, 60);
      genPut(r, 'deskchair', m.x + 115, m.y - 62, 0, 60, 60);
    }
    genPut(r, 'files', r.w - 45, r.h - 50, 180);
    genPut(r, 'cabinet', 0, r.h - 45, 0);
    genPut(r, 'printer', r.w - 60, 60, 0);
  }
  function furnishMakeup(r) {
    var d = genPut(r, 'dresser', (r.w - 120) / 2, 0, 0);
    if (d) genPut(r, 'ch_office', d.x + 30, d.h + 8, 0, 60, 60);
    genPut(r, 'ward2', r.w - 120, r.h - 60, 180);
    genPut(r, 'basin', 0, 0, 0);
    genPut(r, 'mirror', 0, r.h - 10, 0, 80, 10);
  }
  function furnishGreen(r) {
    genPut(r, 'sofa2', (r.w - 160) / 2, 0, 0);
    genPut(r, 'coffee', (r.w - 100) / 2, 120, 0);
    genPut(r, 'tv', (r.w - 180) / 2, r.h - 45, 180);
    genPut(r, 'armchair', 0, (r.h - 85) / 2, 0);
    genPut(r, 'plant_l', r.w - 60, r.h - 60, 0);
  }

  function furnishByKind(r) {
    if (r.kind === 'bed') furnishBedroom(r, r.name.indexOf('رئيسية') >= 0);
    else if (r.kind === 'living') furnishLiving(r);
    else if (r.kind === 'living2') furnishReceptionLiving(r);
    else if (r.kind === 'kitchen') furnishKitchen(r);
    else if (r.kind === 'bath') furnishBath(r);
    else if (r.kind === 'dining') furnishDining(r);
    else if (r.kind === 'office') furnishOfficeRoom(r);
    else if (r.kind === 'meeting') furnishMeeting(r);
    else if (r.kind === 'reception') furnishReceptionRoom(r);
    else if (r.kind === 'studio') furnishStudio(r);
    else if (r.kind === 'tvstage') furnishTvStage(r);
    else if (r.kind === 'control') furnishControl(r);
    else if (r.kind === 'makeup') furnishMakeup(r);
    else if (r.kind === 'green') furnishGreen(r);
  }

  function tvStageSize(seats) {
    if (!seats) return { w: 1000, h: 700, rows: 0, cols: 0 };
    var best = null, start = Math.max(3, Math.ceil(seats / 12));
    for (var rows = start; rows <= 14; rows++) {
      var perRow = Math.ceil(seats / rows);
      var perBlock = Math.ceil(perRow / 2);
      if (perBlock > 6) continue;
      var W = 140 + 90 + 2 * perBlock * 55;
      var H = 250 + rows * 90 + 90;
      if (W < 700 || W > 1800 || H < 700 || H > 2400) continue;
      var score = Math.abs(W / H - 1.2);
      if (!best || score < best.score) best = { w: W, h: H, rows: rows, cols: perRow, score: score };
    }
    if (!best) {
      var r2 = Math.max(3, Math.ceil(seats / 12)), pr = Math.ceil(seats / r2), pb = Math.ceil(pr / 2);
      best = { w: 140 + 90 + 2 * pb * 55, h: 250 + r2 * 90 + 90, rows: r2, cols: pr };
    }
    return best;
  }

  function genFlatRooms(o) {
    var rooms = [];
    if (o.living) rooms.push(roomSpec('صالة', 'living', 5.2, 4.4));
    if (o.dining) rooms.push(roomSpec('سفرة', 'dining', 3.8, 3.2));
    if (o.kitchen) rooms.push(roomSpec('مطبخ', 'kitchen', 3.6, 2.8));
    for (var b = 0; b < o.beds; b++) {
      rooms.push(roomSpec(b === 0 ? 'أوضة النوم الرئيسية' : 'أوضة نوم ' + (b + 1), 'bed', b === 0 ? 4.6 : 4.0, 3.8));
    }
    for (var i = 0; i < o.baths; i++) rooms.push(roomSpec(o.baths > 1 ? 'حمام ' + (i + 1) : 'حمام', 'bath', 2.4, 1.9));
    return rooms;
  }

  function generate() {
    var kind = gen.kind;
    var floors = [];
    var f, i, rooms;
    if (kind === 'studio') {
      floors.push({ id: uid('f'), name: FLOOR_NAMES[0], rooms: [roomSpec('استوديو', 'studio', 6, 4.6)] });
    } else if (kind === 'tvstudio') {
      var sz = tvStageSize(gen.audience || 0);
      var stage = roomSpec('بلاتوه التصوير', 'tvstage', sz.w / 100, sz.h / 100);
      stage.ownRow = true;
      stage.aud = Math.max(0, gen.audience || 0);
      stage.audRows = sz.rows;
      stage.audCols = sz.cols;
      rooms = [stage];
      rooms.push(roomSpec('غرفة الكنترول', 'control', 4.6, 3.6));
      if (gen.makeup) rooms.push(roomSpec('غرفة المكياج', 'makeup', 3.4, 2.8));
      if (gen.green) rooms.push(roomSpec('استراحة الضيوف', 'green', 4.0, 3.4));
      rooms.push(roomSpec('حمام', 'bath', 2.4, 1.9));
      floors.push({ id: uid('f'), name: 'الاستوديو', rooms: rooms });
    } else if (kind === 'living') {
      floors.push({ id: uid('f'), name: FLOOR_NAMES[0], rooms: [
        roomSpec('صالة', 'living', 6.2, 4.8),
        roomSpec('ريسبشن', 'living2', 4.8, 4.2)
      ] });
    } else if (kind === 'office') {
      rooms = [];
      if (gen.reception) rooms.push(roomSpec('استقبال', 'reception', 4.8, 3.8));
      if (gen.meeting) rooms.push(roomSpec('قاعة اجتماعات', 'meeting', 5.2, 4.2));
      for (i = 0; i < gen.offices; i++) rooms.push(roomSpec(gen.offices > 1 ? 'مكتب ' + (i + 1) : 'مكتب', 'office', 3.8, 3.4));
      rooms.push(roomSpec('حمام', 'bath', 2.4, 1.9));
      floors.push({ id: uid('f'), name: FLOOR_NAMES[0], rooms: rooms });
    } else if (kind === 'flat') {
      floors.push({ id: uid('f'), name: FLOOR_NAMES[0], rooms: genFlatRooms(gen) });
    } else if (kind === 'villa') {
      // الأرضي: معيشة ومطبخ واستقبال — من غير أوض نوم
      var ground = [];
      if (gen.living) ground.push(roomSpec('صالة', 'living', 5.2, 4.4));
      if (gen.dining) ground.push(roomSpec('سفرة', 'dining', 3.8, 3.2));
      if (gen.kitchen) ground.push(roomSpec('مطبخ', 'kitchen', 3.6, 2.8));
      ground.push(roomSpec('حمام', 'bath', 2.4, 1.9));
      floors.push({ id: uid('f'), name: FLOOR_NAMES[0], rooms: ground });
      var upper = Math.max(1, gen.floors - 1);
      var per = Math.ceil(gen.beds / upper);
      var made = 0;
      for (f = 1; f < gen.floors; f++) {
        rooms = [];
        for (i = 0; i < per; i++) {
          if (made >= gen.beds) break;
          rooms.push(roomSpec(made === 0 ? 'أوضة النوم الرئيسية' : 'أوضة نوم ' + (made + 1), 'bed', made === 0 ? 4.6 : 4.0, 3.8));
          made++;
        }
        if (!rooms.length) rooms.push(roomSpec('صالة', 'living', 4.4, 3.8));
        rooms.push(roomSpec('حمام', 'bath', 2.4, 1.9));
            floors.push({ id: uid('f'), name: FLOOR_NAMES[f] || ('دور ' + (f + 1)), rooms: rooms });
      }
    } else if (kind === 'tower') {
      for (f = 0; f < gen.floors; f++) {
        floors.push({ id: uid('f'), name: FLOOR_NAMES[f] || ('دور ' + (f + 1)), rooms: genFlatRooms(gen) });
      }
    }
    floors.forEach(function (fl) {
      genLayout(fl.rooms);
      fl.rooms.forEach(function (r) { furnishByKind(r); });
      fl.rooms.forEach(function (r) { ensureKit(r); });
    });
    lastExtrasPlaced = placeExtras(lastBrief && lastBrief.extras, floors);
    return floors;
  }

  function runGenerate() {
    var floors = generate();
    state.floors = floors;
    state.active = 0;
    state.rooms = floors[0].rooms;
    ui.sel = null;
    fitView();
    closeGen();
    updateSelBar();
    renderFloors();
    drawPlan();
    save();
    var items = 0, missing = [];
    floors.forEach(function (fl) {
      fl.rooms.forEach(function (r) {
        items += r.items.length;
        (r.kitMissing || []).forEach(function (m) { missing.push(r.name + ': ' + m); });
      });
    });
    var msg = 'التصميم جاهز: ' + floors.length + ' دور · ' + items + ' قطعة';
    if (lastExtrasPlaced.length) msg += ' · ضفت: ' + lastExtrasPlaced.join('، ');
    if (missing.length) msg += ' · ناقص مكان: ' + missing.slice(0, 3).join('، ');
    else msg += ' · كل المتطلبات موجودة';
    toast(msg);
  }

  /* ---------------- الأوض ---------------- */
  var dlgMode = 'new';
  function openRoomDialog(mode, preset) {
    dlgMode = mode;
    var r = mode === 'edit' && ui.sel && ui.sel.type === 'room' ? roomById(ui.sel.id) : null;
    $('dialog-title').textContent = mode === 'edit' ? 'تعديل الأوضة' : 'أوضة جديدة';
    $('in-name').value = r ? r.name : '';
    $('in-w').value = r ? fmt(r.w / 100) : '4';
    $('in-h').value = r ? fmt(r.h / 100) : '3.5';
    $('btn-dialog-delete').hidden = mode !== 'edit';
    $('dialog-error').hidden = true;
    renderPresets();
    openOverlay('dialog');
    if (preset) {
      $('in-name').value = preset.n;
      $('in-w').value = preset.w;
      $('in-h').value = preset.h;
    }
    setTimeout(function () { if (mode === 'new' && !preset) $('in-name').focus(); }, 80);
  }
  function renderPresets() {
    var box = $('room-presets');
    box.innerHTML = '';
    ROOM_PRESETS.forEach(function (p) {
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'chip';
      b.textContent = p.n;
      b.addEventListener('click', function () {
        $('in-name').value = p.n;
        $('in-w').value = fmt(p.w);
        $('in-h').value = fmt(p.h);
        box.querySelectorAll('.chip').forEach(function (c) { c.classList.remove('on'); });
        b.classList.add('on');
      });
      box.appendChild(b);
    });
  }
  function saveRoomDialog() {
    pushHistory();
    var name = $('in-name').value.trim() || 'أوضة';
    var w = parseFloat($('in-w').value), h = parseFloat($('in-h').value);
    var err = $('dialog-error');
    if (!isFinite(w) || !isFinite(h) || w < 1 || h < 1 || w > 20 || h > 20) {
      err.textContent = 'اكتب المقاس بالمتر بين 1 و 20 (مثال: 4.25)';
      err.hidden = false;
      return;
    }
    var W = Math.round(w * 100), H = Math.round(h * 100);
    if (dlgMode === 'edit') {
      var r = roomById(ui.sel.id);
      if (!r) { closeOverlay(); return; }
      r.name = name; r.w = W; r.h = H;
      r.items.forEach(function (it) { snapItem(it, r); });
      closeOverlay();
      save(); drawPlan(); updateSelBar();
      return;
    }
    var nr = { id: uid('r'), name: name, w: W, h: H, x: 0, y: 0, items: [], auto: false };
    placeRoom(nr);
    state.rooms.push(nr);
    closeOverlay();
    ui.mode = 'furn';
    select({ type: 'room', id: nr.id });
    save(); drawPlan();
    toast('الأوضة اتضافت — اسحب اسمها في أي وقت لتحريكها');
  }
  function placeRoom(r) {
    if (!state.rooms.length) { r.x = 0; r.y = 0; return; }
    var bb = bounds();
    if (bb.w + r.w <= 1150) { r.x = bb.x + bb.w; r.y = bb.y; }
    else { r.x = bb.x; r.y = bb.y + bb.h; }
  }

  /* ---------------- مكتبة العفش ---------------- */
  function catForRoom(name) {
    if (/نوم/.test(name)) return 'bed';
    if (/حمام/.test(name)) return 'bath';
    if (/مطبخ/.test(name)) return 'kitchen';
    if (/سفرة/.test(name)) return 'dining';
    if (/مكتب|دراس/.test(name)) return 'study';
    if (/مدخل|انترية|انتريه/.test(name)) return 'entry';
    if (/غسيل|مخزن|مخزن|خدم/.test(name)) return 'laundry';
    if (/بلكونة|تراس|حديقة|جاردن/.test(name)) return 'outdoor';
    return 'living';
  }
  function targetRoom() {
    if (ui.sel) {
      var r = ui.sel.type === 'room' ? roomById(ui.sel.id) : roomById(ui.sel.roomId);
      if (r) return r;
    }
    if (state.rooms.length === 1) return state.rooms[0];
    var c = hitRoom(toWorldX(cw / 2), toWorldY(ch / 2));
    if (c) return c;
    return state.rooms[0] || null;
  }
  var OPEN_ITEMS = [
    { t: 'door', n: 'باب ٧٠', w: 70, al: 'ابواب بيبان' },
    { t: 'door', n: 'باب ٨٠', w: 80, al: 'ابواب بيبان' },
    { t: 'door', n: 'باب ٩٠', w: 90, al: 'ابواب بيبان' },
    { t: 'door', n: 'باب ١٠٠', w: 100, al: 'ابواب بيبان' },
    { t: 'door', n: 'باب حمام ٧٠', w: 70, al: 'ابواب حمام' },
    { t: 'door', n: 'باب مزدوج ١٦٠', w: 160, al: 'ابواب' },
    { t: 'window', n: 'شباك ٨٠', w: 80, al: 'شبابيك نوافذ' },
    { t: 'window', n: 'شباك ١٢٠', w: 120, al: 'شبابيك نوافذ' },
    { t: 'window', n: 'شباك ١٦٠', w: 160, al: 'شبابيك نوافذ' },
    { t: 'window', n: 'شباك ٢٠٠', w: 200, al: 'شبابيك نوافذ' },
    { t: 'window', n: 'شباك حمام ٦٠', w: 60, al: 'شبابيك حمام' },
    { t: 'window', n: 'شباك مطبخ ١٠٠', w: 100, al: 'شبابيك مطبخ' },
    { t: 'column', n: 'عمود ٣٠', d: 30, al: 'اعمدة خرسانة' },
    { t: 'column', n: 'عمود ٤٠', d: 40, al: 'اعمدة' },
    { t: 'column', n: 'عمود دائري ٣٠', d: 30, shape: 'round', al: 'اعمدة دايرة' }
  ];
  function panelItems() {
    var out = [];
    ROOM_PRESETS.forEach(function (p, i) {
      out.push({ kind: 'room', id: 'rm' + i, n: (p.n.indexOf('أوضة') === 0 ? p.n : 'أوضة ' + p.n), w: Math.round(p.w * 100), h: Math.round(p.h * 100), preset: p, cat: 'rooms' });
    });
    OPEN_ITEMS.forEach(function (o, i) {
      out.push({ kind: o.t, id: 'op' + i, n: o.n, w: o.w, d: o.d, shape: o.shape, al: o.al, cat: 'open' });
    });
    LIB.forEach(function (f) {
      out.push({ kind: 'furn', id: f.k, n: f.n, al: f.al, w: f.w, h: f.h, f: f, cat: f.cat });
    });
    return out;
  }
  var PANEL_CATS = [{ k: 'all', n: 'الكل' }, { k: 'rooms', n: 'أوض' }, { k: 'open', n: 'أبواب وشبابيك' }];
  function openLibrary() {
    ui.cat = state.rooms.length ? 'all' : 'rooms';
    ui.q = '';
    var si = $('library-search');
    if (si) si.value = '';
    renderLibrary();
    openOverlay('library');
  }
  /* تبسيط الحروف العربية للبحث */
  function norm(s) {
    return String(s == null ? '' : s)
      .replace(/[\u064B-\u0652\u0670\u0640]/g, '')
      .replace(/[أإآٱ]/g, 'ا')
      .replace(/ى/g, 'ي')
      .replace(/ؤ/g, 'و')
      .replace(/ئ/g, 'ي')
      .replace(/ة/g, 'ه')
      .replace(/\s+/g, ' ')
      .trim();
  }
  function libMatches(f, q) {
    var hay = norm(f.n + ' ' + (f.al || '') + ' ' + (CAT_N[f.cat] || ''));
    var words = hay.split(' ').filter(Boolean);
    var parts = norm(q).split(' ').filter(function (w) { return w.length > 1; });
    if (!parts.length) return norm(f.n).indexOf(norm(q)) >= 0;
    // مطابقة من أول الكلمة بس: «باب» ما تطلعش «شبابيك»
    return parts.every(function (w) {
      return words.some(function (x) { return x === w || x.indexOf(w) === 0; });
    });
  }
  var CAT_N = {};
  CATS.forEach(function (c) { CAT_N[c.k] = c.n; });
  function renderLibrary() {
    var chips = $('library-chips');
    var inp = $('library-search');
    var q = inp ? inp.value : '';
    ui.q = q;
    var searching = norm(q).length > 0;
    chips.innerHTML = '';
    var activeChip = null;
    var allChips = PANEL_CATS.concat(CATS);
    allChips.forEach(function (c) {
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'chip' + (!searching && c.k === ui.cat ? ' on' : '');
      b.textContent = c.n;
      if (!searching && c.k === ui.cat) activeChip = b;
      b.addEventListener('click', function () {
        ui.cat = c.k;
        if (inp) inp.value = '';
        renderLibrary();
      });
      chips.appendChild(b);
    });
    if (activeChip) setTimeout(function () { activeChip.scrollIntoView({ inline: 'center', block: 'nearest' }); }, 30);
    var grid = $('library-grid');
    grid.innerHTML = '';
    var pool = panelItems();
    var list = searching
      ? pool.filter(function (f) { return libMatches(f, q); })
      : pool.filter(function (f) { return ui.cat === 'all' || f.cat === ui.cat; });
    var cnt = $('library-count');
    if (cnt) cnt.textContent = searching ? (list.length + ' نتيجة') : (list.length + ' قطعة');
    if (!list.length) {
      var em = document.createElement('div');
      em.className = 'lib-empty';
      em.textContent = 'مفيش حاجة بالاسم ده. جرّب «باب» أو «شباك» أو «سرير» أو «كنبة».';
      grid.appendChild(em);
      return;
    }
    var io = libObserver();
    list.forEach(function (f) {
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'lib-item';
      b.innerHTML = '<span class="lib-icon"></span><span class="lib-text"><span class="lib-name"></span><span class="lib-size"></span></span>';
      b.__f = f;
      if (io) io.observe(b); else paintTileIcon(b);
      b.querySelector('.lib-name').textContent = f.n;
      var sizeTxt = (f.kind === 'door' || f.kind === 'window') ? ('عرض ' + f.w + ' سم')
        : f.kind === 'column' ? ('مقاس ' + (f.d || 30) + ' سم')
        : f.kind === 'room' ? ((f.w / 100) + ' × ' + (f.h / 100) + ' م')
        : f.w + ' × ' + f.h + ' سم';
      b.querySelector('.lib-size').textContent = sizeTxt;
      b.addEventListener('pointerdown', function (ev) { panelDragStart(f, ev, b); });
      grid.appendChild(b);
    });
  }
  var THUMB_CACHE = {};
  var libIO = null;
  function thumbURL(f) {
    var key = f.kind + '|' + (f.id || '') + '|' + f.w + 'x' + f.h + '|' + (f.shape || '');
    if (THUMB_CACHE[key]) return THUMB_CACHE[key];
    var url = panelThumb(f).toDataURL('image/png');
    THUMB_CACHE[key] = url;
    return url;
  }
  function paintTileIcon(b) {
    if (!b || b.__drawn || !b.__f) return;
    var f = b.__f;
    b.__drawn = true;
    var box = b.querySelector('.lib-icon');
    if (!box) return;
    var img = document.createElement('img');
    img.width = 34; img.height = 34; img.alt = ''; img.draggable = false;
    img.src = thumbURL(f);
    box.innerHTML = '';
    box.appendChild(img);
  }
  /* الصور بتترسم بس لما القطعة تبان — عشان الشيت يفتح فورًا مهما طال
     ليستة العفش، والسكرول ما يتعلّقش */
  function libObserver() {
    if (libIO || typeof IntersectionObserver === 'undefined') return libIO;
    var grid = $('library-grid');
    if (!grid) return null;
    libIO = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        paintTileIcon(en.target);
        libIO.unobserve(en.target);
      });
    }, { root: grid, rootMargin: '160px 0px' });
    return libIO;
  }
  /* صورة صغيرة للقطعة في المكتبة */
  function thumbFor(f) {
    var c = document.createElement('canvas');
    var size = 34, d = 2;
    c.width = size * d; c.height = size * d;
    c.style.width = size + 'px'; c.style.height = size + 'px';
    var g = c.getContext('2d');
    g.scale(d, d);
    var pad = 3;
    var s = Math.min((size - pad * 2) / f.w, (size - pad * 2) / f.h);
    var w = f.w * s, h = f.h * s;
    paintItem(g, { k: f.k, name: '', x: 0, y: 0, w: f.w, h: f.h, rot: 0 }, false, s,
      (size - w) / 2, (size - h) / 2, 6);
    return c;
  }
  function panelThumb(f) {
    var c = document.createElement('canvas');
    var size = 34, d = 2;
    c.width = size * d; c.height = size * d;
    c.style.width = size + 'px'; c.style.height = size + 'px';
    var g = c.getContext('2d');
    g.scale(d, d);
    if (f.kind === 'room') {
      g.fillStyle = 'rgba(210,228,215,.6)';
      g.fillRect(6, 6, 22, 22);
      g.strokeStyle = '#5b6459'; g.lineWidth = 2;
      g.strokeRect(6, 6, 22, 22);
      return c;
    }
    if (f.kind === 'door' || f.kind === 'window') {
      g.strokeStyle = '#5b6459'; g.lineWidth = 3.4;
      g.beginPath(); g.moveTo(3, 22); g.lineTo(13, 22); g.moveTo(21, 22); g.lineTo(31, 22); g.stroke();
      g.strokeStyle = '#8f968a'; g.lineWidth = 1.6;
      if (f.kind === 'door') {
        g.beginPath(); g.moveTo(13, 22); g.lineTo(13, 14); g.stroke();
        g.beginPath(); g.arc(13, 22, 8, -Math.PI / 2, 0); g.stroke();
      } else {
        g.beginPath(); g.moveTo(13, 18); g.lineTo(21, 18); g.moveTo(13, 26); g.lineTo(21, 26);
        g.moveTo(13, 18); g.lineTo(13, 26); g.moveTo(21, 18); g.lineTo(21, 26); g.stroke();
      }
      return c;
    }
    if (f.kind === 'column') {
      g.fillStyle = '#4a4f45';
      if (f.shape === 'round') { g.beginPath(); g.arc(17, 17, 8, 0, Math.PI * 2); g.fill(); }
      else g.fillRect(9, 9, 16, 16);
      return c;
    }
    return thumbFor(f.f);
  }
  function roomAtPoint(x, y) {
    for (var i = state.rooms.length - 1; i >= 0; i--) {
      var r = state.rooms[i];
      if (x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h) return r;
    }
    return null;
  }
  function showGhostBar(on, name) {
    var el = $('ghost-bar');
    if (!el) return;
    el.hidden = !on;
    if (on && $('ghost-name')) $('ghost-name').textContent = name || '';
  }
  function cancelGhost() {
    ui.ghost = null;
    showGhostBar(false);
    drawPlan();
  }
  function commitGhost(pt) {
    var g = ui.ghost;
    ui.ghost = null;
    showGhostBar(false);
    if (!g) { drawPlan(); return; }
    var it = g.item;
    if (it.kind === 'furn') {
      var r = roomAtPoint(pt.x, pt.y);
      if (!r) { toast('حطها جوه أوضة'); drawPlan(); return; }
      pushHistory();
      var w = Math.min(it.f.w, r.w), h = Math.min(it.f.h, r.h);
      var x = Math.max(0, Math.min(r.w - w, Math.round((pt.x - r.x - w / 2) / 5) * 5));
      var y = Math.max(0, Math.min(r.h - h, Math.round((pt.y - r.y - h / 2) / 5) * 5));
      var o = { id: uid('i'), k: it.f.k, name: it.f.n, x: x, y: y, w: w, h: h, rot: 0 };
      r.items.push(o);
      select({ type: 'item', id: o.id, roomId: r.id });
      save(); drawPlan();
      toast(it.n + ' اتحط في ' + r.name);
      return;
    }
    if (it.kind === 'door' || it.kind === 'window') {
      var wall = wallForPoint(pt.x, pt.y, 70);
      if (!wall) { toast('قرّب من حيطة أو حافة أوضة'); drawPlan(); return; }
      pushHistory();
      var L = wallLen(wall);
      var pos = ptSeg(pt.x, pt.y, wall.x1, wall.y1, wall.x2, wall.y2).t * L;
      pos = Math.max(it.w / 2, Math.min(L - it.w / 2, Math.round(pos / 5) * 5));
      opensArr().push({ id: uid('o'), wallId: wall.id, pos: pos, w: it.w, kind: it.kind });
      save(); drawPlan();
      toast(it.n + ' اتحط — تقدر تسحبه في أي وقت');
      return;
    }
    if (it.kind === 'column') {
      var rc = roomAtPoint(pt.x, pt.y);
      if (!rc) { toast('حط العمود جوه أوضة'); drawPlan(); return; }
      pushHistory();
      colsArr().push({ id: uid('c'), x: Math.round(pt.x / 5) * 5, y: Math.round(pt.y / 5) * 5, d: it.d || 30, shape: it.shape || 'sq' });
      save(); drawPlan();
      toast('العمود اتحط');
      return;
    }
  }
  var pDrag = null;
  /* دوسة على قطعة = اختيار مقصود. السحب لازم يبدأ بعد ثبات الإصبع (٢٢٠ مللي)
     عشان السكرول جوه المكتبة ما يختارش ولا يحط حاجة أبدًا. */
  function panelTap(f) {
    if (f.kind === 'room') { openRoomDialog('new', f.preset); return; }
    closeOverlay();
    var c0 = { x: (cw / 2 - view.ox) / view.s, y: (ch / 2 - view.oy) / view.s };
    ui.ghost = { item: f, x: c0.x, y: c0.y };
    showGhostBar(true, f.n);
    drawPlan();
    toast('اسحب ' + f.n + ' في مكانه');
  }
  function panelDragStart(f, ev, tile) {
    if (ev.pointerType === 'mouse' && ev.button !== 0) return;
    if (pDrag) pDrag.cleanup();
    var isTouch = ev.pointerType !== 'mouse';
    var pd = {
      f: f, x0: ev.clientX, y0: ev.clientY, lx: ev.clientX, ly: ev.clientY,
      tile: tile, armed: false, moved: false, timer: null
    };
    pDrag = pd;
    function cleanup() {
      if (pd.timer) { clearTimeout(pd.timer); pd.timer = null; }
      tile.removeEventListener('touchmove', onMove);
      tile.removeEventListener('touchend', onUp);
      tile.removeEventListener('touchcancel', onCancel);
      document.removeEventListener('pointermove', onMove, true);
      document.removeEventListener('pointerup', onUp, true);
      document.removeEventListener('pointercancel', onCancel, true);
      tile.classList.remove('lifted');
      if (pDrag === pd) pDrag = null;
    }
    pd.cleanup = cleanup;
    function pos(e) {
      var t = (e.touches && e.touches[0]) || (e.changedTouches && e.changedTouches[0]);
      return t ? { x: t.clientX, y: t.clientY } : { x: e.clientX, y: e.clientY };
    }
    function arm() {
      if (pDrag !== pd || pd.armed) return;
      if (f.kind === 'room') { cleanup(); return; }
      pd.armed = true;
      tile.classList.add('lifted');
      softCloseOverlay();
      var rect = canvas.getBoundingClientRect();
      ui.ghost = { item: f, x: 0, y: 0 };
      var px = Math.min(Math.max(pd.lx, rect.left + 2), rect.right - 2);
      var py = Math.min(Math.max(pd.ly, rect.top + 2), rect.bottom - 2);
      ui.ghost.x = toWorldX(px - rect.left);
      ui.ghost.y = toWorldY(py - rect.top);
      showGhostBar(true, f.n);
      drawPlan();
    }
    function onMove(e) {
      var p = pos(e);
      if (!p) return;
      pd.lx = p.x; pd.ly = p.y;
      if (!pd.armed) {
        // المستخدم بيسكرول — منلغيش أي اختيار ونسيبه يسكرول طبيعي
        if (Math.hypot(p.x - pd.x0, p.y - pd.y0) > 10) cleanup();
        return;
      }
      if (e.cancelable) e.preventDefault();
      pd.moved = true;
      var rect = canvas.getBoundingClientRect();
      if (ui.ghost) {
        ui.ghost.x = toWorldX(p.x - rect.left);
        ui.ghost.y = toWorldY(p.y - rect.top);
        drawPlan();
      }
    }
    function onUp(e) {
      var armed = pd.armed, moved = pd.moved;
      cleanup();
      closeOverlay();
      if (armed && moved && ui.ghost) { commitGhost({ x: ui.ghost.x, y: ui.ghost.y }); return; }
      if (armed) { ui.ghost = null; showGhostBar(false); drawPlan(); }
      if (Math.hypot(pd.lx - pd.x0, pd.ly - pd.y0) <= 10) panelTap(pd.f);
    }
    function onCancel(e) {
      var armed = pd.armed, moved = pd.moved;
      cleanup();
      closeOverlay();
      if (armed && moved && ui.ghost) commitGhost({ x: ui.ghost.x, y: ui.ghost.y });
      else if (armed) { ui.ghost = null; showGhostBar(false); drawPlan(); }
    }
    pd.timer = setTimeout(arm, 220);
    if (isTouch) {
      tile.addEventListener('touchmove', onMove, { passive: false });
      tile.addEventListener('touchend', onUp);
      tile.addEventListener('touchcancel', onCancel);
    } else {
      document.addEventListener('pointermove', onMove, true);
      document.addEventListener('pointerup', onUp, true);
      document.addEventListener('pointercancel', onCancel, true);
    }
  }
  function drawGhost() {
    var g = ui.ghost;
    if (!g) return;
    var it = g.item, wx = g.x, wy = g.y;
    ctx.save();
    if (it.kind === 'furn') {
      var r = roomAtPoint(wx, wy);
      var w = r ? Math.min(it.f.w, r.w) : it.f.w, h = r ? Math.min(it.f.h, r.h) : it.f.h;
      ctx.globalAlpha = .82;
      paintItem(ctx, { k: it.f.k, name: '', x: wx - w / 2, y: wy - h / 2, w: w, h: h, rot: 0 },
        false, view.s, view.ox, view.oy, 11);
      ctx.globalAlpha = 1;
      ctx.setLineDash([6, 4]);
      ctx.strokeStyle = r ? '#1f6f4a' : '#c0472c';
      ctx.lineWidth = 1.8;
      ctx.strokeRect(toScreenX(wx - w / 2), toScreenY(wy - h / 2), w * view.s, h * view.s);
    } else if (it.kind === 'door' || it.kind === 'window') {
      var wall = wallForPoint(wx, wy, 70);
      if (wall) {
        var L = wallLen(wall);
        var pos = Math.max(it.w / 2, Math.min(L - it.w / 2, ptSeg(wx, wy, wall.x1, wall.y1, wall.x2, wall.y2).t * L));
        var ang = Math.atan2(wall.y2 - wall.y1, wall.x2 - wall.x1);
        var cx = wall.x1 + Math.cos(ang) * pos, cy = wall.y1 + Math.sin(ang) * pos;
        ctx.setLineDash([5, 4]);
        ctx.strokeStyle = '#1f6f4a';
        ctx.lineWidth = Math.max(4, (wall.t || ST_T) * view.s);
        ctx.beginPath();
        ctx.moveTo(toScreenX(cx - Math.cos(ang) * it.w / 2), toScreenY(cy - Math.sin(ang) * it.w / 2));
        ctx.lineTo(toScreenX(cx + Math.cos(ang) * it.w / 2), toScreenY(cy + Math.sin(ang) * it.w / 2));
        ctx.stroke();
      } else {
        ctx.setLineDash([5, 4]);
        ctx.strokeStyle = '#c0472c';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(toScreenX(wx), toScreenY(wy), 18, 0, Math.PI * 2);
        ctx.stroke();
      }
    } else if (it.kind === 'column') {
      var rc = roomAtPoint(wx, wy);
      var dd = (it.d || 30) * view.s;
      ctx.setLineDash([5, 4]);
      ctx.strokeStyle = rc ? '#1f6f4a' : '#c0472c';
      ctx.lineWidth = 2;
      if (it.shape === 'round') {
        ctx.beginPath(); ctx.arc(toScreenX(wx), toScreenY(wy), dd / 2, 0, Math.PI * 2); ctx.stroke();
      } else {
        ctx.strokeRect(toScreenX(wx) - dd / 2, toScreenY(wy) - dd / 2, dd, dd);
      }
    }
    ctx.restore();
  }

  function addItem(f) {
    var r = targetRoom();
    if (!r) { toast('ضيف أوضة الأول'); return; }
    pushHistory();
    var w = Math.min(f.w, r.w), h = Math.min(f.h, r.h);
    var pos = findSpot(r, w, h);
    var it = { id: uid('i'), k: f.k, name: f.n, x: pos.x, y: pos.y, w: w, h: h, rot: 0 };
    if (f.fam === 'dtable') {
      var m = 55;
      it.x = Math.min(Math.max(it.x, m), Math.max(0, r.w - it.w - m));
      it.y = Math.min(Math.max(it.y, m), Math.max(0, r.h - it.h - m));
    }
    r.items.push(it);
    closeOverlay();
    select({ type: 'item', id: it.id, roomId: r.id });
    save(); drawPlan();
    toast(f.n + ' اتضاف في ' + r.name);
  }
  function findSpot(r, w, h) {
    var step = 10;
    for (var y = 0; y + h <= r.h; y += step) {
      for (var x = 0; x + w <= r.w; x += step) {
        if (!overlaps(r, x, y, w, h)) return { x: x, y: y };
      }
    }
    return { x: Math.max(0, Math.round((r.w - w) / 2)), y: Math.max(0, Math.round((r.h - h) / 2)) };
  }
  function overlaps(r, x, y, w, h) {
    return r.items.some(function (it) {
      return !(x + w <= it.x || it.x + it.w <= x || y + h <= it.y || it.y + it.h <= y);
    });
  }

  /* ---------------- رسم الشقة كاملة (للطباعة) ---------------- */
  function drawFlat(g, box, fixedScale) {
    var bb = bounds();
    var pad = 46;
    var s = fixedScale || Math.min((box.w - pad * 2) / (bb.w + WALL * 2), (box.h - pad * 2) / (bb.h + WALL * 2));
    var ox = box.x + (box.w - (bb.w + WALL * 2) * s) / 2 + WALL * s - bb.x * s;
    var oy = box.y + (box.h - (bb.h + WALL * 2) * s) / 2 + WALL * s - bb.y * s;

    g.save();
    g.fillStyle = '#2f322c';
    state.rooms.forEach(function (r) {
      g.fillRect(ox + (r.x - WALL) * s, oy + (r.y - WALL) * s, (r.w + WALL * 2) * s, (r.h + WALL * 2) * s);
    });
    state.rooms.forEach(function (r) {
      g.fillStyle = '#ffffff';
      g.fillRect(ox + r.x * s, oy + r.y * s, r.w * s, r.h * s);
      if (s * GRID > 7) {
        g.strokeStyle = '#f1efe8'; g.lineWidth = 1; g.beginPath();
        for (var gx = GRID; gx < r.w; gx += GRID) {
          var px = Math.round(ox + (r.x + gx) * s) + .5;
          g.moveTo(px, oy + r.y * s); g.lineTo(px, oy + (r.y + r.h) * s);
        }
        for (var gy = GRID; gy < r.h; gy += GRID) {
          var py = Math.round(oy + (r.y + gy) * s) + .5;
          g.moveTo(ox + r.x * s, py); g.lineTo(ox + (r.x + r.w) * s, py);
        }
        g.stroke();
      }
    });
    state.rooms.forEach(function (r) {
      g.strokeStyle = '#2f322c'; g.lineWidth = Math.max(1.5, s * 2);
      g.strokeRect(ox + r.x * s, oy + r.y * s, r.w * s, r.h * s);
    });
    state.rooms.forEach(function (r) {
      paintOpenings(g, r, s, function (wx) { return ox + wx * s; }, function (wy) { return oy + wy * s; }, WALL * s);
    });
    if (pdfStruct) {
      drawStruct(g, s, function (wx) { return ox + wx * s; }, function (wy) { return oy + wy * s; },
        { walls: pdfStruct.walls, openings: pdfStruct.openings, columns: pdfStruct.columns, ink: '#2f322c' });
    }

    // اسم الأوضة (تحت العفش، عند الحافة السفلية)
    var fsW = Math.max(13, Math.min(26, s * 10));
    state.rooms.forEach(function (r) {
      var X = ox + r.x * s, Y = oy + r.y * s, W = r.w * s, H = r.h * s;
      if (W < 50 || H < 26) return;
      g.direction = 'rtl';
      g.textAlign = 'center';
      g.textBaseline = 'middle';
      var label = r.name + ' · ' + fmt2(r.w / 100) + '×' + fmt2(r.h / 100) + ' م · ' + fmt2(area(r)) + ' م²';
      var ft = fitText(g, label, W - 16, fsW, 700);
      var cy = oy + (r.y + tagWorldY(r)) * s;
      g.lineJoin = 'round';
      g.strokeStyle = 'rgba(255,255,255,.92)';
      g.lineWidth = Math.max(3, ft.fs * .18);
      g.font = '700 ' + ft.fs + 'px "Segoe UI",Tahoma,system-ui,sans-serif';
      g.strokeText(ft.t, X + W / 2, cy);
      g.fillStyle = '#a3a094';
      g.fillText(ft.t, X + W / 2, cy);
    });

    var fsF = Math.max(11, Math.min(26, s * 9));
    state.rooms.forEach(function (r) {
      var rx = ox + r.x * s, ry = oy + r.y * s;
      drawOrder(r.items).forEach(function (it) {
        paintItem(g, it, false, s, rx, ry, fsF);
        if (pdfKey && pdfKey.map) {
          var num = pdfKey.map[keyOf(it)];
          if (num) {
            var pw2 = it.w * s, ph2 = it.h * s;
            var br = Math.max(8, Math.min(16, Math.min(pw2, ph2) * .24));
            drawBadge(g, rx + it.x * s + br + 2, ry + it.y * s + br + 2, br, num);
          }
        }
      });
    });

    // مقاس الشقة كله
    var bb2 = boundsRooms();
    var X2 = ox + bb2.x * s, Y2 = oy + bb2.y * s, W2 = bb2.w * s, H2 = bb2.h * s;
    var off = WALL * s + 26;
    var dfs = Math.max(14, Math.min(26, s * 12));
    g.font = '600 ' + dfs + 'px "Segoe UI",Tahoma,system-ui,sans-serif';
    g.direction = 'rtl'; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.strokeStyle = '#9aa093'; g.lineWidth = 1.4;
    var yb = Y2 + H2 + off;
    g.beginPath(); g.moveTo(X2, yb); g.lineTo(X2 + W2, yb); g.stroke();
    g.beginPath(); g.moveTo(X2, yb - 6); g.lineTo(X2, yb + 6); g.stroke();
    g.beginPath(); g.moveTo(X2 + W2, yb - 6); g.lineTo(X2 + W2, yb + 6); g.stroke();
    var t1 = fmt2(bb2.w / 100) + ' م';
    var t1w = g.measureText(t1).width;
    g.fillStyle = '#ffffff';
    g.fillRect(X2 + W2 / 2 - t1w / 2 - 6, yb - dfs * .8, t1w + 12, dfs * 1.6);
    g.fillStyle = '#4b5046';
    g.fillText(t1, X2 + W2 / 2, yb);

    var xl = X2 - off;
    g.beginPath(); g.moveTo(xl, Y2); g.lineTo(xl, Y2 + H2); g.stroke();
    g.save();
    g.translate(xl, Y2 + H2 / 2);
    g.rotate(-Math.PI / 2);
    var t2 = fmt2(bb2.h / 100) + ' م';
    var t2w = g.measureText(t2).width;
    g.fillStyle = '#ffffff';
    g.fillRect(-t2w / 2 - 6, -dfs * .8, t2w + 12, dfs * 1.6);
    g.fillStyle = '#4b5046';
    g.fillText(t2, 0, 0);
    g.restore();
    g.restore();
  }


  /* ---------------- الحياط الداخلية والفتحات والأعمدة ---------------- */
  function floorNow() { return state.floors[state.active] || state.floors[0]; }
  function wallsArr() { var f = floorNow(); if (!Array.isArray(f.walls)) f.walls = []; return f.walls; }
  function opensArr() { var f = floorNow(); if (!Array.isArray(f.openings)) f.openings = []; return f.openings; }
  function colsArr() { var f = floorNow(); if (!Array.isArray(f.columns)) f.columns = []; return f.columns; }
  function wallLen(w) { return Math.hypot(w.x2 - w.x1, w.y2 - w.y1); }
  function wallById(id) { var arr = wallsArr(); for (var i = 0; i < arr.length; i++) if (arr[i].id === id) return arr[i]; return null; }
  function snapW(v) { return Math.round(v / GRID) * GRID; }
  function ptSeg(px, py, x1, y1, x2, y2) {
    var dx = x2 - x1, dy = y2 - y1;
    var L2 = dx * dx + dy * dy;
    var t = L2 ? ((px - x1) * dx + (py - y1) * dy) / L2 : 0;
    t = Math.max(0, Math.min(1, t));
    var cx = x1 + t * dx, cy = y1 + t * dy;
    return { d: Math.hypot(px - cx, py - cy), t: t };
  }
  function hitWall(wx, wy, tol) {
    tol = tol || 22;
    var best = null, bd = 1e9;
    wallsArr().forEach(function (w) {
      var p = ptSeg(wx, wy, w.x1, w.y1, w.x2, w.y2);
      var dd = p.d - (w.t || ST_T) / 2;
      if (dd < tol && dd < bd) { bd = dd; best = w; }
    });
    return best;
  }
  function roomEdgeAt(wx, wy, tol) {
    tol = tol || 45;
    var best = null, bd = 1e9;
    state.rooms.forEach(function (r) {
      [
        { x1: r.x, y1: r.y, x2: r.x + r.w, y2: r.y },
        { x1: r.x + r.w, y1: r.y, x2: r.x + r.w, y2: r.y + r.h },
        { x1: r.x, y1: r.y + r.h, x2: r.x + r.w, y2: r.y + r.h },
        { x1: r.x, y1: r.y, x2: r.x, y2: r.y + r.h }
      ].forEach(function (e) {
        var p = ptSeg(wx, wy, e.x1, e.y1, e.x2, e.y2);
        if (p.d < tol && p.d < bd) { bd = p.d; best = e; }
      });
    });
    return best;
  }
  function wallForPoint(wx, wy, tol) {
    var w = hitWall(wx, wy, tol || 60);
    if (w) return w;
    var e = roomEdgeAt(wx, wy, tol || 60);
    if (!e) return null;
    var w2 = wallOnEdge(e);
    if (!w2) {
      w2 = { id: uid('w'), x1: e.x1, y1: e.y1, x2: e.x2, y2: e.y2, t: ST_T };
      wallsArr().push(w2);
    }
    return w2;
  }
  function wallOnEdge(e) {
    var found = null;
    wallsArr().forEach(function (k) {
      var same = (Math.abs(k.x1 - e.x1) < 3 && Math.abs(k.y1 - e.y1) < 3 && Math.abs(k.x2 - e.x2) < 3 && Math.abs(k.y2 - e.y2) < 3)
        || (Math.abs(k.x1 - e.x2) < 3 && Math.abs(k.y1 - e.y2) < 3 && Math.abs(k.x2 - e.x1) < 3 && Math.abs(k.y2 - e.y1) < 3);
      if (same) found = k;
    });
    return found;
  }
  function hitCol(wx, wy) {
    var best = null, bd = 1e9;
    colsArr().forEach(function (c) {
      var dd = Math.hypot(wx - c.x, wy - c.y) - (c.d || 30) / 2;
      if (dd < 18 && dd < bd) { bd = dd; best = c; }
    });
    return best;
  }
  function hitOpening(wx, wy) {
    var best = null, bd = 1e9;
    opensArr().forEach(function (o) {
      var w = wallById(o.wallId);
      if (!w) return;
      var ang = Math.atan2(w.y2 - w.y1, w.x2 - w.x1);
      var cx = w.x1 + Math.cos(ang) * o.pos, cy = w.y1 + Math.sin(ang) * o.pos;
      var dd = Math.hypot(wx - cx, wy - cy) - o.w / 2;
      if (dd < 16 && dd < bd) { bd = dd; best = o; }
    });
    return best;
  }

  /* ترسم الحياط والفتحات والأعمدة — نفس الكود للشاشة وللـPDF */
  function drawStruct(g, s, toX, toY, o) {
    o = o || {};
    var walls = o.walls || wallsArr();
    var opens = o.openings || opensArr();
    var cols = o.columns || colsArr();
    var ink = o.ink || '#2f322c';
    var lineInk = o.lineInk || '#8f968a';
    var colInk = o.colInk || '#4a4f45';
    var selW = (o.sel && o.sel.type === 'wall') ? o.sel.id : null;
    var selC = (o.sel && o.sel.type === 'col') ? o.sel.id : null;

    walls.forEach(function (w) {
      var L = wallLen(w);
      if (L < 1) return;
      var ang = Math.atan2(w.y2 - w.y1, w.x2 - w.x1);
      var T = Math.max(4, (w.t || ST_T) * s);
      var Ls = L * s;
      var ops = opens.filter(function (x) { return x.wallId === w.id; })
        .sort(function (p1, p2) { return p1.pos - p2.pos; });
      g.save();
      g.translate(toX(w.x1), toY(w.y1));
      g.rotate(ang);
      g.fillStyle = (selW === w.id) ? '#1f6f4a' : ink;
      var cur = 0;
      ops.forEach(function (op) {
        var a0 = Math.max(0, (op.pos - op.w / 2) * s);
        var b0 = Math.min(Ls, (op.pos + op.w / 2) * s);
        if (a0 > cur) g.fillRect(cur, -T / 2, a0 - cur, T);
        cur = Math.max(cur, b0);
      });
      if (cur < Ls) g.fillRect(cur, -T / 2, Ls - cur, T);
      ops.forEach(function (op) {
        var a0 = Math.max(0, (op.pos - op.w / 2) * s);
        var b0 = Math.min(Ls, (op.pos + op.w / 2) * s);
        var ww = b0 - a0;
        if (ww <= 1) return;
        g.strokeStyle = lineInk;
        g.lineWidth = Math.max(1, Math.min(1.8, T * .18));
        if (op.kind === 'window') {
          g.strokeStyle = '#5f7d72';
          g.lineWidth = Math.max(1.4, Math.min(2.2, T * .16));
          g.beginPath();
          g.moveTo(a0, -T / 2); g.lineTo(b0, -T / 2);
          g.moveTo(a0, T / 2); g.lineTo(b0, T / 2);
          g.moveTo(a0, 0); g.lineTo(b0, 0);
          g.moveTo(a0, -T / 2); g.lineTo(a0, T / 2);
          g.moveTo(b0, -T / 2); g.lineTo(b0, T / 2);
          g.stroke();
        } else {
          g.beginPath(); g.moveTo(a0, 0); g.lineTo(a0, -ww); g.stroke();
          g.beginPath(); g.arc(a0, 0, ww, -Math.PI / 2, 0); g.stroke();
        }
      });
      g.restore();
    });

    cols.forEach(function (c) {
      var d = (c.d || 30) * s;
      g.fillStyle = (selC === c.id) ? '#1f6f4a' : colInk;
      if (c.shape === 'round') {
        g.beginPath(); g.arc(toX(c.x), toY(c.y), d / 2, 0, Math.PI * 2); g.fill();
      } else {
        g.fillRect(toX(c.x) - d / 2, toY(c.y) - d / 2, d, d);
      }
    });
  }

  /* ---------------- دايلوج الحيطة/الباب/الشباك/العمود ---------------- */
  var stEdit = null;
  function chipSet(rowId, val) {
    var row = $(rowId);
    if (!row) return;
    Array.prototype.forEach.call(row.children, function (b) {
      b.classList.toggle('on', b.getAttribute('data-' + (rowId === 'st-dir' ? 'dir' : 'shape')) === val);
    });
  }
  function chipVal(rowId) {
    var row = $(rowId);
    if (!row) return '';
    var attr = (rowId === 'st-dir') ? 'data-dir' : 'data-shape';
    for (var i = 0; i < row.children.length; i++) {
      if (row.children[i].classList.contains('on')) return row.children[i].getAttribute(attr);
    }
    return row.children[0] ? row.children[0].getAttribute(attr) : '';
  }
  function stShow(ids) {
    ['st-f-len', 'st-f-dir', 'st-f-thick', 'st-f-pos', 'st-f-size', 'st-f-shape'].forEach(function (id) {
      var e = $(id); if (e) e.hidden = ids.indexOf(id) < 0;
    });
  }
  function openStDialog(kind, data) {
    stEdit = { kind: kind, id: data.id || null, data: data };
    $('st-error').hidden = true;
    $('btn-st-delete').hidden = !data.id;
    if (kind === 'wall') {
      $('st-title').textContent = data.id ? 'تعديل الحيطة' : 'حيطة جديدة';
      stShow(['st-f-len', 'st-f-dir', 'st-f-thick']);
      $('st-len-label').textContent = 'الطول (م)';
      $('st-len').value = (wallLen(data) / 100).toFixed(2);
      var horiz = Math.abs(data.x2 - data.x1) >= Math.abs(data.y2 - data.y1);
      chipSet('st-dir', horiz ? 'h' : 'v');
      $('st-thick').value = data.t || ST_T;
    } else if (kind === 'door' || kind === 'window') {
      $('st-title').textContent = (kind === 'door' ? 'باب' : 'شباك') + (data.id ? ' — تعديل' : ' جديد');
      stShow(['st-f-len', 'st-f-pos']);
      $('st-len-label').textContent = 'العرض (م)';
      $('st-len').value = (data.w / 100).toFixed(2);
      $('st-pos').value = (data.pos / 100).toFixed(2);
    } else {
      $('st-title').textContent = data.id ? 'تعديل العمود' : 'عمود جديد';
      stShow(['st-f-size', 'st-f-shape']);
      $('st-size').value = data.d || 30;
      chipSet('st-shape', data.shape || 'sq');
    }
    $('st-backdrop').hidden = false;
    $('st-dialog').hidden = false;
  }
  function closeStDialog() {
    $('st-backdrop').hidden = true;
    $('st-dialog').hidden = true;
    stEdit = null;
  }
  function saveStDialog() {
    pushHistory();
    if (!stEdit) return;
    var kind = stEdit.kind, d = stEdit.data, err = $('st-error');
    function num(id) { var v = parseFloat($(id).value); return isFinite(v) ? v : NaN; }
    err.hidden = true;
    if (kind === 'wall') {
      var L = num('st-len');
      if (!(L >= 0.2 && L <= 40)) { err.textContent = 'اكتب طول بين 0.2 و40 متر'; err.hidden = false; return; }
      var th = num('st-thick'); if (!(th >= 6 && th <= 40)) th = ST_T;
      var dir = chipVal('st-dir') || 'h';
      var Lcm = Math.round(L * 100);
      if (d.id) {
        var ex = wallById(d.id);
        if (ex) {
          ex.t = Math.round(th);
          if (dir === 'h') { ex.y2 = ex.y1; ex.x2 = ex.x1 + Lcm; }
          else { ex.x2 = ex.x1; ex.y2 = ex.y1 + Lcm; }
        }
      } else {
        var nw = { id: uid('w'), x1: d.x1, y1: d.y1, t: Math.round(th) };
        if (dir === 'h') { nw.x2 = d.x1 + Lcm; nw.y2 = d.y1; }
        else { nw.x2 = d.x1; nw.y2 = d.y1 + Lcm; }
        wallsArr().push(nw);
      }
    } else if (kind === 'door' || kind === 'window') {
      var wall = wallById(d.wallId);
      if (!wall) { err.textContent = 'الحيطة مش موجودة'; err.hidden = false; return; }
      var wd = num('st-len'), ps = num('st-pos');
      if (!(wd >= 0.4 && wd <= 4)) { err.textContent = 'اكتب عرض بين 0.4 و4 متر'; err.hidden = false; return; }
      if (!(ps >= 0)) ps = 0;
      var wcm = Math.round(wd * 100), pcm = Math.round(ps * 100), WL = wallLen(wall);
      if (pcm - wcm / 2 < 0) pcm = wcm / 2;
      if (pcm + wcm / 2 > WL) pcm = WL - wcm / 2;
      if (d.id) {
        opensArr().forEach(function (o) { if (o.id === d.id) { o.pos = pcm; o.w = wcm; } });
      } else {
        opensArr().push({ id: uid('o'), wallId: wall.id, pos: pcm, w: wcm, kind: kind });
      }
    } else {
      var sz = num('st-size');
      if (!(sz >= 10 && sz <= 120)) { err.textContent = 'اكتب مقاس بين 10 و120 سم'; err.hidden = false; return; }
      var shape = chipVal('st-shape') || 'sq';
      if (d.id) {
        colsArr().forEach(function (c) { if (c.id === d.id) { c.d = Math.round(sz); c.shape = shape; } });
      } else {
        colsArr().push({ id: uid('c'), x: d.x, y: d.y, d: Math.round(sz), shape: shape });
      }
    }
    closeStDialog();
    save(); drawPlan();
  }
  function deleteSt() {
    pushHistory();
    if (!stEdit || !stEdit.id) return;
    var id = stEdit.id, kind = stEdit.kind;
    if (kind === 'wall') {
      var f = floorNow();
      f.walls = wallsArr().filter(function (w) { return w.id !== id; });
      f.openings = opensArr().filter(function (o) { return o.wallId !== id; });
    } else if (kind === 'door' || kind === 'window') {
      var f2 = floorNow();
      f2.openings = opensArr().filter(function (o) { return o.id !== id; });
    } else {
      var f3 = floorNow();
      f3.columns = colsArr().filter(function (c) { return c.id !== id; });
    }
    closeStDialog();
    save(); drawPlan();
    toast('اتمسح');
  }
  function wallToolDown(wx, wy, p) {
    p = p || { x: 0, y: 0 };
    var t = ui.wallTool || 'wall';
    if (t === 'wall') {
      var hw = hitWall(wx, wy);
      if (hw) { openStDialog('wall', hw); return; }
      gesture = { type: 'drawWall', x0: snapW(wx), y0: snapW(wy), x1: snapW(wx), y1: snapW(wy), moved: false };
      return;
    }
    if (t === 'door' || t === 'window') {
      var eo = hitOpening(wx, wy);
      if (eo) { openStDialog(eo.kind, eo); return; }
      var w2 = wallForPoint(wx, wy, 45);
      if (!w2) { toast('اضغط على حيطة أو على حافة أوضة عشان تحط ' + (t === 'door' ? 'الباب' : 'الشباك')); return; }
      var pr = ptSeg(wx, wy, w2.x1, w2.y1, w2.x2, w2.y2);
      openStDialog(t, { wallId: w2.id, pos: Math.round(pr.t * wallLen(w2)), w: t === 'door' ? 90 : 120 });
      return;
    }
    var hc = hitCol(wx, wy);
    if (hc) { openStDialog('column', hc); return; }
    openStDialog('column', { x: snapW(wx), y: snapW(wy), d: 30, shape: 'sq' });
  }

  /* ---------------- صفحات الـ PDF ---------------- */
  function newPage(w, h) {
    var c = document.createElement('canvas');
    c.width = w; c.height = h;
    var g = c.getContext('2d');
    g.fillStyle = '#ffffff';
    g.fillRect(0, 0, w, h);
    g.direction = 'rtl';
    return { c: c, g: g };
  }
  function txt(g, s, x, y, o) {
    o = o || {};
    g.font = (o.weight || 400) + ' ' + (o.size || 24) + 'px "Segoe UI",Tahoma,system-ui,sans-serif';
    g.fillStyle = o.color || '#1c1d1a';
    g.textAlign = o.align || 'right';
    g.direction = o.ltr ? 'ltr' : 'rtl';
    g.fillText(s, x, y);
  }
  function today() {
    return new Date().toLocaleDateString('ar-EG', { day: 'numeric', month: 'long', year: 'numeric' });
  }

  var pdfStruct = null;
  var PL = { w: 1754, h: 1240 };   // A4 عرضي 150dpi (297×210 مم)
  var PP = { w: 1240, h: 1754 };   // A4 طولي 150dpi
  var PX_PER_MM = PL.w / 297;      // ≈ 5.9057 بكسل لكل ملليمتر على الورق
  function scalePx(den) { return PX_PER_MM * (10 / den); }   // بكسل لكل سم في العالم عند مقياس 1:den

  /* شريط مقياس مطبوع: كل مربع = ١ متر حقيقي على الورق */
  function drawScaleBar(g, box, s, sLabel) {
    if (!s) return;
    var maxM = 5;
    while (maxM > 1 && maxM * 100 * s > box.w * 0.42) maxM--;
    var unit = 100 * s;                      // عرض ١ متر بالبكسل
    var x0 = box.x + 24;
    var y0 = box.y + box.h - 26;
    var hBar = 9;
    g.save();
    g.strokeStyle = '#4b5046'; g.lineWidth = 1.2;
    for (var m = 0; m < maxM; m++) {
      g.fillStyle = (m % 2 === 0) ? '#4b5046' : '#ffffff';
      g.fillRect(x0 + m * unit, y0, unit, hBar);
      g.strokeRect(x0 + m * unit, y0, unit, hBar);
    }
    g.direction = 'rtl'; g.textAlign = 'center'; g.textBaseline = 'top';
    g.font = '600 16px "Segoe UI",Tahoma,system-ui,sans-serif';
    g.fillStyle = '#4b5046';
    for (var k = 0; k <= maxM; k++) {
      g.fillText(String(k), x0 + k * unit, y0 + hBar + 4);
    }
    g.textAlign = 'right';
    g.textBaseline = 'bottom';
    g.font = '600 17px "Segoe UI",Tahoma,system-ui,sans-serif';
    g.fillStyle = '#6b6f68';
    g.fillText('متر · المقياس ' + sLabel, x0 + maxM * unit, y0 - 6);
    g.restore();
  }

  function planPage(fl, floorName, multi, pageNo, totalPages) {
    var rooms = (fl && fl.rooms) ? fl.rooms : [];
    var prev = state.rooms;
    state.rooms = rooms;
    pdfStruct = { walls: (fl && fl.walls) || [], openings: (fl && fl.openings) || [], columns: (fl && fl.columns) || [] };
    var p = newPage(PL.w, PL.h), g = p.g;
    g.fillStyle = '#1f6f4a';
    g.fillRect(PL.w - 70 - 70, 62, 70, 9);
    var ttl = (floorName && floorName.indexOf('الدور') !== 0) ? floorName : 'الشقة';    txt(g, 'مخطط ' + ttl + (multi ? ' — ' + floorName : ''), PL.w - 70, 140, { size: 40, weight: 700 });
    var sub = (state.project ? state.project + '   ·   ' : '') + today();
    txt(g, sub, PL.w - 70, 184, { size: 21, color: '#6b6f68' });
    txt(g, 'إجمالي المساحة ' + fmt2(totalArea()) + ' م²   ·   ' + rooms.length + ' أوضة',
      PL.w - 70, 216, { size: 21, color: '#6b6f68' });
    if (state.client) txt(g, 'العميل: ' + state.client, 70, 140, { size: 23, weight: 600, align: 'left' });
    if (state.designer) txt(g, 'المهندس/المصمم: ' + state.designer, 70, 180, { size: 22, align: 'left', color: '#4b5046' });
    g.strokeStyle = '#e3e0d8'; g.lineWidth = 1.5;
    g.beginPath(); g.moveTo(70, 244); g.lineTo(PL.w - 70, 244); g.stroke();

    // مقياس رسم حقيقي: 1:50 ولو مش داخل 1:100
    var bbP = bounds();
    var box = { x: 70, y: 264, w: PL.w - 140, h: PL.h - 264 - 110 };
    var needW = (bbP.w + WALL * 2), needH = (bbP.h + WALL * 2);
    var margin = 96;
    var sUse, sLabel;
    if (needW * scalePx(50) <= box.w - margin && needH * scalePx(50) <= box.h - margin) {
      sUse = scalePx(50); sLabel = '1:50';
    } else if (needW * scalePx(100) <= box.w - margin && needH * scalePx(100) <= box.h - margin) {
      sUse = scalePx(100); sLabel = '1:100';
    } else {
      sUse = Math.min((box.w - margin) / needW, (box.h - margin) / needH);
      sLabel = 'بدون مقياس';
    }
    txt(g, 'المقياس ' + sLabel, PL.w - 70, 246, { size: 19, color: '#6b6f68' });

    drawFlat(g, box, sUse);
    drawScaleBar(g, box, sUse, sLabel);
    footer(g, PL, pageNo, totalPages);
    pdfStruct = null;
    state.rooms = prev;
    return { c: p.c, w: 841.89, h: 595.28, pw: PL.w, ph: PL.h };
  }

  function grandArea() {
    var t = 0;
    state.floors.forEach(function (f) {
      (f.rooms || []).forEach(function (r) { t += area(r); });
    });
    return t;
  }

  function summaryRows() {
    var multi = state.floors.length > 1;
    var rows = [];
    state.floors.forEach(function (f) {
      if (!f.rooms || !f.rooms.length) return;
      if (multi) {
        var fa = 0;
        f.rooms.forEach(function (r) { fa += area(r); });
        rows.push({ t: 'f', name: f.name, meta: f.rooms.length + ' أوضة · ' + fmt2(fa) + ' م²' });
      }
      f.rooms.forEach(function (r) {
        rows.push({ t: 'r', name: r.name, dims: fmt(r.w / 100) + ' × ' + fmt(r.h / 100) + ' م', area: fmt(area(r)) + ' م²' });
      });
    });
    return rows;
  }

  /* بلوك لكل أوضة: الاسم + المقاس بالمتر + المساحة المحسوبة */
  function summaryPages(startPage, totalPages) {
    var multi = state.floors.length > 1;
    var rows = [];
    state.floors.forEach(function (f) {
      if (!f.rooms || !f.rooms.length) return;
      var fa = 0;
      f.rooms.forEach(function (r) { fa += area(r); });
      if (multi) rows.push({ t: 'f', name: f.name, meta: f.rooms.length + ' أوضة · ' + fmt2(fa) + ' م²' });
      f.rooms.forEach(function (r) { rows.push({ t: 'r', name: r.name, w: r.w, h: r.h, a: area(r) }); });
    });
    if (!rows.length) return [];

    var perCol = 5, perPage = perCol * 2;
    var pages = [];
    for (var i = 0; i < rows.length; i += perPage) pages.push(rows.slice(i, i + perPage));
    var out = [];
    pages.forEach(function (chunk, ci) {
      var p = newPage(PP.w, PP.h), g = p.g;
      g.fillStyle = '#1f6f4a';
      g.fillRect(PP.w - 140, 78, 70, 9);
      txt(g, 'الأوض والمساحات', PP.w - 70, 168, { size: 44, weight: 700 });
      txt(g, (state.project || 'شقة') + '   ·   ' + today(), PP.w - 70, 212, { size: 22, color: '#6b6f68' });
      if (state.client) txt(g, 'العميل: ' + state.client, 70, 168, { size: 21, weight: 600, align: 'left' });
      if (state.designer) txt(g, 'المهندس/المصمم: ' + state.designer, 70, 204, { size: 21, align: 'left', color: '#4b5046' });
      g.strokeStyle = '#e3e0d8'; g.lineWidth = 1.5;
      g.beginPath(); g.moveTo(70, 248); g.lineTo(PP.w - 70, 248); g.stroke();

      var cw = (PP.w - 140 - 22) / 2;
      var chh = 132;
      var y0 = 288;
      var idx = 0;
      chunk.forEach(function (r) {
        var c = Math.floor(idx / perCol);
        var ri = idx % perCol;
        idx++;
        var x = c === 0 ? PP.w - 70 - cw : 70;
        var y = y0 + ri * (chh + 14);
        if (r.t === 'f') {
          txt(g, r.name, PP.w - 70, y + 26, { size: 26, weight: 700, color: '#143b2a' });
          txt(g, r.meta, 70, y + 26, { size: 18, color: '#8a8f84', align: 'left' });
          g.strokeStyle = '#cfe4d8'; g.lineWidth = 2.5;
          g.beginPath(); g.moveTo(70, y + 40); g.lineTo(PP.w - 70, y + 40); g.stroke();
          return;
        }
        g.fillStyle = '#f8faf7';
        roundRect(g, x, y, cw, chh, 14); g.fill();
        g.strokeStyle = '#e4e8e0'; g.lineWidth = 1.4;
        roundRect(g, x, y, cw, chh, 14); g.stroke();
        txt(g, r.name, x + cw - 20, y + 42, { size: 24, weight: 700, color: '#1c1d1a' });
        txt(g, fmt2(r.w / 100) + ' × ' + fmt2(r.h / 100) + ' م', x + cw - 20, y + 76, { size: 20, color: '#6b6f68' });
        txt(g, 'المساحة', x + 22, y + 58, { size: 16, color: '#8a8f84', align: 'left' });
        txt(g, fmt2(r.a) + ' م²', x + 22, y + 96, { size: 27, weight: 700, color: '#1f6f4a', align: 'left' });
      });

      if (ci === pages.length - 1) {
        var by = PP.h - 170;
        g.fillStyle = '#eef6f1';
        roundRect(g, 70, by - 44, PP.w - 140, 92, 16); g.fill();
        txt(g, 'إجمالي مساحة المشروع', PP.w - 100, by + 14, { size: 26, weight: 700, color: '#1f6f4a' });
        txt(g, fmt2(grandArea()) + ' م²', 110, by + 14, { size: 26, weight: 700, color: '#1f6f4a', align: 'left' });
      }
      footer(g, PP, startPage + ci, totalPages);
      out.push({ c: p.c, w: 595.28, h: 841.89, pw: PP.w, ph: PP.h });
    });
    return out;
  }

  /* مفتاح العفش المرقّم: رقم على الرسم = نفس الرقم في المفتاح */
  var pdfKey = null;
  function keyOf(it) { return it.k + '|' + it.w + 'x' + it.h; }
  function buildKey() {
    var list = [], map = {};
    state.floors.forEach(function (f) {
      (f.rooms || []).forEach(function (r) {
        drawOrder(r.items || []).forEach(function (it) {
          var k = keyOf(it);
          if (!map[k]) {
            map[k] = list.length + 1;
            list.push({ n: map[k], k: it.k, name: it.name, w: it.w, h: it.h, count: 0, rooms: [] });
          }
          var e = list[map[k] - 1];
          e.count++;
          if (e.rooms.indexOf(r.name) < 0) e.rooms.push(r.name);
        });
      });
    });
    return { list: list, map: map };
  }
  function drawBadge(g, cx, cy, r, num) {
    g.save();
    g.beginPath(); g.arc(cx, cy, r, 0, Math.PI * 2);
    g.fillStyle = '#ffffff'; g.fill();
    g.strokeStyle = '#2f322c'; g.lineWidth = 1.6; g.stroke();
    g.fillStyle = '#2f322c';
    g.direction = 'ltr';
    g.textAlign = 'center'; g.textBaseline = 'middle';
    g.font = '700 ' + Math.round(r * 1.25) + 'px "Segoe UI",Tahoma,system-ui,sans-serif';
    g.fillText(String(num), cx, cy + r * .06);
    g.restore();
  }
  function keyPages(startPage, totalPages) {
    var out = [];
    var list = (pdfKey && pdfKey.list) || [];
    if (!list.length) return out;
    var perPage = 17;
    var chunks = [];
    for (var i = 0; i < list.length; i += perPage) chunks.push(list.slice(i, i + perPage));
    chunks.forEach(function (chunk, ci) {
      var p = newPage(PP.w, PP.h), g = p.g;
      g.fillStyle = '#1f6f4a';
      g.fillRect(PP.w - 140, 78, 70, 9);
      txt(g, 'مفتاح العفش', PP.w - 70, 168, { size: 44, weight: 700 });
      txt(g, (state.project || 'شقة') + '   ·   ' + today(), PP.w - 70, 212, { size: 22, color: '#6b6f68' });
      if (state.client) txt(g, 'العميل: ' + state.client, 70, 168, { size: 21, weight: 600, align: 'left' });
      if (state.designer) txt(g, 'المهندس/المصمم: ' + state.designer, 70, 204, { size: 21, align: 'left', color: '#4b5046' });
      txt(g, 'كل رقم على المخطط = نفس الرقم هنا', 70, 252, { size: 17, color: '#8a8f84', align: 'left' });
      g.strokeStyle = '#e3e0d8'; g.lineWidth = 1.5;
      g.beginPath(); g.moveTo(70, 272); g.lineTo(PP.w - 70, 272); g.stroke();

      var y0 = 316;
      chunk.forEach(function (e, idx) {
        var yy = y0 + idx * 80;
        var cxN = PP.w - 104;
        drawBadge(g, cxN, yy, 17, e.n);
        var bx = PP.w - 264, by = yy - 33, bw = 66, bh = 66;
        g.fillStyle = '#fbfcfa';
        roundRect(g, bx, by, bw, bh, 8); g.fill();
        g.strokeStyle = '#e8eae3'; g.lineWidth = 1.1;
        roundRect(g, bx, by, bw, bh, 8); g.stroke();
        var sc = Math.min((bw - 16) / e.w, (bh - 16) / e.h);
        paintItem(g, { k: e.k, name: '', x: 0, y: 0, w: e.w, h: e.h, rot: 0 }, false, sc,
          bx + (bw - e.w * sc) / 2, by + (bh - e.h * sc) / 2, 5);
        txt(g, e.name, PP.w - 286, yy - 8, { size: 22, weight: 600 });
        txt(g, fmt(e.w) + '×' + fmt(e.h) + ' سم · ' + e.count + (e.count > 1 ? ' قطع' : ' قطعة'), PP.w - 286, yy + 22, { size: 18, color: '#6b6f68' });
        var roomsTxt = e.rooms.join('، ');
        var ft = fitText(g, roomsTxt, 780, 17, 400);
        g.font = '400 ' + ft.fs + 'px "Segoe UI",Tahoma,system-ui,sans-serif';
        g.fillStyle = '#8a8f84'; g.textAlign = 'left'; g.direction = 'rtl';
        g.fillText(ft.t, 74, yy + 6);
        g.strokeStyle = '#eef0ea'; g.lineWidth = 1;
        g.beginPath(); g.moveTo(70, yy + 40); g.lineTo(PP.w - 70, yy + 40); g.stroke();
      });
      footer(g, PP, startPage + ci, totalPages);
      out.push({ c: p.c, w: 595.28, h: 841.89, pw: PP.w, ph: PP.h });
    });
    return out;
  }

  function planLabel() {
    var f0 = state.floors && state.floors[0];
    var nm = f0 ? f0.name : '';
    return (nm && nm.indexOf('الدور') !== 0) ? nm : 'الشقة';
  }
  function footer(g, size, pageNo, totalPages) {
    g.strokeStyle = '#e3e0d8'; g.lineWidth = 1.5;
    g.beginPath(); g.moveTo(70, size.h - 96); g.lineTo(size.w - 70, size.h - 96); g.stroke();
    txt(g, 'ahmod — تصميم ' + planLabel() + ' بالمقاسات', 70, size.h - 56, { size: 20, color: '#8a8f84', align: 'left' });
    txt(g, 'صفحة ' + pageNo + ' من ' + totalPages, size.w - 70, size.h - 56, { size: 20, color: '#8a8f84' });
  }

  /* ---------------- تكوين PDF ---------------- */
  function jpegFromCanvas(c, q) {
    var dataUrl = c.toDataURL('image/jpeg', q || 0.85);
    var b64 = dataUrl.slice(dataUrl.indexOf(',') + 1);
    var bin = atob(b64);
    var arr = new Uint8Array(bin.length);
    for (var i = 0; i < bin.length; i++) arr[i] = bin.charCodeAt(i);
    return arr;
  }
  function buildPdf(pages) {
    var enc = new TextEncoder();
    var chunks = [], len = 0;
    function push(p) {
      var b = (typeof p === 'string') ? enc.encode(p) : p;
      chunks.push(b); len += b.length;
    }
    var n = pages.length, numObjs = 2 + n * 3;
    var offsets = new Array(numObjs + 1);
    push('%PDF-1.4\n');
    push(new Uint8Array([0x25, 0xE2, 0xE3, 0xCF, 0xD3, 0x0A]));
    function obj(id, body) {
      offsets[id] = len;
      push(id + ' 0 obj\n');
      if (Array.isArray(body)) body.forEach(push); else push(body);
      push('\nendobj\n');
    }
    var kids = [];
    for (var i = 0; i < n; i++) kids.push((3 + i * 3) + ' 0 R');
    obj(1, '<< /Type /Catalog /Pages 2 0 R >>');
    obj(2, '<< /Type /Pages /Kids [' + kids.join(' ') + '] /Count ' + n + ' >>');
    pages.forEach(function (pg, i) {
      var pid = 3 + i * 3, iid = pid + 1, cid = pid + 2;
      obj(pid, '<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ' + pg.w + ' ' + pg.h + '] ' +
        '/Resources << /XObject << /Im0 ' + iid + ' 0 R >> >> /Contents ' + cid + ' 0 R >>');
      offsets[iid] = len;
      push(iid + ' 0 obj\n');
      push('<< /Type /XObject /Subtype /Image /Width ' + pg.pw + ' /Height ' + pg.ph +
        ' /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ' + pg.jpeg.length + ' >>\nstream\n');
      push(pg.jpeg);
      push('\nendstream\nendobj\n');
      var cs = 'q ' + pg.w + ' 0 0 ' + pg.h + ' 0 0 cm /Im0 Do Q';
      obj(cid, '<< /Length ' + cs.length + ' >>\nstream\n' + cs + '\nendstream');
    });
    var xrefPos = len;
    push('xref\n0 ' + (numObjs + 1) + '\n0000000000 65535 f \n');
    for (var id = 1; id <= numObjs; id++) push(String(offsets[id]).padStart(10, '0') + ' 00000 n \n');
    push('trailer\n<< /Size ' + (numObjs + 1) + ' /Root 1 0 R >>\nstartxref\n' + xrefPos + '\n%%EOF\n');
    var out = new Uint8Array(len), off = 0;
    chunks.forEach(function (c) { out.set(c, off); off += c.length; });
    return out;
  }

  var exporting = false;
  function buildPages(totalPages) {
    var out = [];
    var multi = state.floors.length > 1;
    var n = 1;
    pdfKey = buildKey();
    state.floors.forEach(function (f) {
      if (!f.rooms || !f.rooms.length) return;
      out.push(planPage(f, f.name, multi, n, totalPages));
      n++;
    });
    var sum = summaryPages(n, totalPages);
    out = out.concat(sum);
    n += sum.length;
    out = out.concat(keyPages(n, totalPages));
    return out;
  }

  function exportPdf() {
    state.floors[state.active].rooms = state.rooms;
    var any = false;
    state.floors.forEach(function (f) { if (f.rooms && f.rooms.length) any = true; });
    if (!any) { toast('ضيف أوضة الأول'); return; }
    if (!acctPro()) { showPay(); return; }
    if (exporting) return;
    exporting = true;
    toast('بجهّز الـ PDF…');
    setTimeout(function () {
      try {
        var probe = buildPages(1);
        var totalPages = probe.length;
        var pages = buildPages(totalPages);
        pages.forEach(function (p) { p.jpeg = jpegFromCanvas(p.c); delete p.c; });
        var bytes = buildPdf(pages);
        var blob = new Blob([bytes], { type: 'application/pdf' });
        var url = URL.createObjectURL(blob);
        var name = (state.project || 'شقة').replace(/[\\/:*?"<>|\n]/g, '').trim().slice(0, 40) || 'شقة';
        var a = document.createElement('a');
        a.href = url; a.download = name + '.pdf'; a.rel = 'noopener';
        document.body.appendChild(a); a.click(); a.remove();
        setTimeout(function () { URL.revokeObjectURL(url); }, 90000);
        toast('الـ PDF نزل على جهازك');
      } catch (err) {
        toast('حصلت مشكلة في تكوين الـ PDF');
      } finally { exporting = false; }
    }, 60);
  }

  /* ---------------- الطبقات ---------------- */
  function openOverlay(which) {
    $('library-sheet').classList.remove('soft-hide');
    $('library-backdrop').classList.remove('soft-hide');
    if (which === 'library') { $('library-backdrop').hidden = false; $('library-sheet').hidden = false; }
    else { $('dialog-backdrop').hidden = false; $('room-dialog').hidden = false; }
  }
  /* إخفاء ناعم: بنسيب الشيت في الصفحة (مش hidden) عشان إشارة الإصبع
     اللي بدأت السحب ما تتلغيش في نص الطريق */
  function softCloseOverlay() {
    $('library-sheet').classList.add('soft-hide');
    $('library-backdrop').classList.add('soft-hide');
    $('dialog-backdrop').hidden = true;
    $('room-dialog').hidden = true;
  }
  function closeOverlay() {
    $('library-sheet').classList.remove('soft-hide');
    $('library-backdrop').classList.remove('soft-hide');
    $('library-backdrop').hidden = true;
    $('library-sheet').hidden = true;
    $('dialog-backdrop').hidden = true;
    $('room-dialog').hidden = true;
  }
  var toastTimer = null;
  function toast(msg) {
    var t = $('toast');
    t.textContent = msg;
    t.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { t.hidden = true; }, 2400);
  }

  /* ---------------- الأزرار ---------------- */
  $('project-name').addEventListener('input', function () { state.project = this.value; save(); });
  $('btn-add-room').addEventListener('click', function () { openRoomDialog('new'); });
  $('btn-open-library').addEventListener('click', openLibrary);
  $('library-search').addEventListener('input', function () { renderLibrary(); });
  $('library-search').addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); this.blur(); } });
  $('btn-gen').addEventListener('click', openGen);  $('btn-close-gen').addEventListener('click', closeGen);
  $('gen-backdrop').addEventListener('click', closeGen);
  $('btn-gen-run').addEventListener('click', function () {
    if (!acctPro()) { closeGen(); showPay(); return; }
    pushHistory();
    applyBrief(); runGenerate();
  });
  var briefTimer = null;
  $('gen-brief').addEventListener('input', function () {
    clearTimeout(briefTimer);
    briefTimer = setTimeout(function () { applyBrief(); }, 250);
  });
  function openPdfDialog() {
    $('pdf-client').value = state.client || '';
    $('pdf-designer').value = state.designer || '';
    $('pdf-backdrop').hidden = false;
    $('pdf-dialog').hidden = false;
  }
  function closePdfDialog() {
    $('pdf-backdrop').hidden = true;
    $('pdf-dialog').hidden = true;
  }
  $('btn-export').addEventListener('click', function () {
    state.floors[state.active].rooms = state.rooms;
    var any = false;
    state.floors.forEach(function (f) { if (f.rooms && f.rooms.length) any = true; });
    if (!any) { toast('ضيف أوضة الأول'); return; }
    if (!acctPro()) { showPay(); return; }
    openPdfDialog();
  });
  $('btn-pdf-cancel').addEventListener('click', closePdfDialog);
  $('pdf-backdrop').addEventListener('click', closePdfDialog);
  $('btn-pdf-go').addEventListener('click', function () {
    state.client = $('pdf-client').value.trim();
    state.designer = $('pdf-designer').value.trim();
    saveNow();
    closePdfDialog();
    exportPdf();
  });
  ['pdf-client', 'pdf-designer'].forEach(function (id) {
    $(id).addEventListener('keydown', function (e) {
      if (e.key === 'Enter') { e.preventDefault(); $('btn-pdf-go').click(); }
    });
  });
  $('btn-projects').addEventListener('click', openProjects);
  $('btn-close-projects').addEventListener('click', closeProjects);
  $('projects-backdrop').addEventListener('click', closeProjects);
  $('btn-new-project').addEventListener('click', newProject);
  $('btn-login').addEventListener('click', function () { doAuth('in'); });
  $('btn-signup').addEventListener('click', function () { doAuth('up'); });
  $('btn-auth-google').addEventListener('click', doGoogle);
  $('btn-skip-login').addEventListener('click', function () {
    try { localStorage.setItem('ahmod.nologin', '1'); } catch (e) {}
    closeLogin();
  });
  $('btn-close-login').addEventListener('click', closeLogin);
  $('login-backdrop').addEventListener('click', closeLogin);
  $('btn-open-bp').addEventListener('click', openBp);
  $('btn-close-bp').addEventListener('click', closeBp);
  $('bp-backdrop').addEventListener('click', closeBp);
  $('bp-file').addEventListener('change', function () { bpLoadFile(this.files && this.files[0]); });
  $('bp-width').addEventListener('input', function () { if (bp.cells) bpBuildRooms(); });
  $('bp-run').addEventListener('click', bpCreate);
  $('btn-account').addEventListener('click', function () { if (acct.on) openAccount(); else openLogin(); });
  $('btn-close-account').addEventListener('click', closeAccount);
  $('account-backdrop').addEventListener('click', closeAccount);
  $('btn-acct-out').addEventListener('click', function () { closeAccount(); doSignOut(); });
  $('btn-acct-projects').addEventListener('click', function () { closeAccount(); openProjects(); });
  $('btn-more').addEventListener('click', openMore);
  $('btn-close-more').addEventListener('click', closeMore);
  $('more-backdrop').addEventListener('click', closeMore);
  $('btn-contact').addEventListener('click', function () { closeMore(); openContact(); });
  $('btn-close-contact').addEventListener('click', closeContact);
  $('btn-admin').addEventListener('click', openAdmin);
  $('btn-close-admin').addEventListener('click', closeAdmin);
  $('admin-backdrop').addEventListener('click', closeAdmin);
  $('contact-backdrop').addEventListener('click', closeContact);
  $('btn-copy-num').addEventListener('click', copyPhone);
  $('btn-copy-pay').addEventListener('click', function () { if (PAY_NUMBER) copyText(PAY_NUMBER, 'اتنسخ رقم الدفع: ' + PAY_NUMBER); });
  $('btn-pay-ok').addEventListener('click', closePay);
  $('btn-pay-login').addEventListener('click', function () { closePay(); openLogin(); });
  $('pay-backdrop').addEventListener('click', closePay);
  $('btn-dialog-save').addEventListener('click', saveRoomDialog);
  $('btn-floor-save').addEventListener('click', saveFloorDialog);
  $('btn-floor-cancel').addEventListener('click', closeFloorDialog);
  $('btn-floor-delete').addEventListener('click', deleteFloor);
  $('floor-backdrop').addEventListener('click', closeFloorDialog);
  $('btn-dialog-cancel').addEventListener('click', closeOverlay);
  $('dialog-backdrop').addEventListener('click', closeOverlay);
  $('library-backdrop').addEventListener('click', closeOverlay);
  $('btn-close-library').addEventListener('click', closeOverlay);
  $('btn-zoom-in').addEventListener('click', function () { zoomAt(cw / 2, ch / 2, 1.35); drawPlan(); });
  $('btn-zoom-out').addEventListener('click', function () { zoomAt(cw / 2, ch / 2, 1 / 1.35); drawPlan(); });
  $('btn-fit').addEventListener('click', function () { fitView(); drawPlan(); });

  function setMode(m) {
    return;
    ui.mode = m;
    $('btn-mode-furn').classList.toggle('on', m === 'furn');
    $('btn-mode-room').classList.toggle('on', m === 'room');
    $('btn-mode-wall').classList.toggle('on', m === 'wall');
    var wt = $('wall-tools');
    if (wt) wt.hidden = (m !== 'wall');
    if (m !== 'furn') select(null);
    $('mode-hint').textContent = m === 'room'
      ? 'اسحب اسم الأوضة لتحريكها'
      : (m === 'wall' ? 'اسحب بإيدك لرسم حيطة، أو اختار باب/شباك/عمود من الشريط اللي تحت'
        : 'اسحب العفش بإيدك. اضغط على الأوضة عشان تختارها.');
  }
  ['furn', 'room', 'wall'].forEach(function (m) {
    var b = $('btn-mode-' + m);
    if (b) b.addEventListener('click', function () { setMode(m); });
  });
  Array.prototype.forEach.call(document.querySelectorAll('#wall-tools [data-wt]'), function (b) {
    b.addEventListener('click', function () {
      ui.wallTool = b.getAttribute('data-wt');
      Array.prototype.forEach.call(document.querySelectorAll('#wall-tools [data-wt]'), function (x) {
        x.classList.toggle('on', x === b);
      });
      var hint = { wall: 'اسحب بإيدك لرسم حيطة، وبعدها اكتب الطول والاتجاه',
        door: 'اضغط على أي حيطة أو حافة أوضة عشان تحط باب في المكان اللي تختاره',
        window: 'اضغط على أي حيطة أو حافة أوضة عشان تحط شباك',
        column: 'اضغط في المكان اللي عايز فيه عمود' };
      $('mode-hint').textContent = hint[ui.wallTool] || '';
    });
  });
  Array.prototype.forEach.call(document.querySelectorAll('#st-dir [data-dir], #st-shape [data-shape]'), function (b) {
    b.addEventListener('click', function () {
      var row = b.parentNode;
      Array.prototype.forEach.call(row.children, function (x) { x.classList.toggle('on', x === b); });
    });
  });
  if ($('btn-floor-dup')) $('btn-floor-dup').addEventListener('click', copyFloor);
  if ($('btn-st-save')) $('btn-st-save').addEventListener('click', saveStDialog);
  if ($('btn-st-cancel')) $('btn-st-cancel').addEventListener('click', closeStDialog);
  if ($('st-backdrop')) $('st-backdrop').addEventListener('click', closeStDialog);
  if ($('btn-st-delete')) $('btn-st-delete').addEventListener('click', deleteSt);

  $('btn-rotate').addEventListener('click', function () {
    var it = selItem(); if (!it) return;
    var r = roomById(ui.sel.roomId);
    pushHistory();
    setItemAngle(it, r, normDeg(it.rot) + 90);
    updateSelBar(); drawPlan(); save();
  });
  $('btn-dupe').addEventListener('click', duplicateItem);
  if ($('btn-ghost-cancel')) $('btn-ghost-cancel').addEventListener('click', cancelGhost);
  function openAngle() {
    var it = selItem(); if (!it) return;
    var cur = Math.round(normDeg(it.rot));
    $('angle-input').value = cur;
    Array.prototype.forEach.call(document.querySelectorAll('#angle-chips [data-ang]'), function (b) {
      b.classList.toggle('on', Number(b.getAttribute('data-ang')) === cur);
    });
    $('angle-backdrop').hidden = false;
    $('angle-dialog').hidden = false;
  }
  function closeAngle() {
    $('angle-backdrop').hidden = true;
    $('angle-dialog').hidden = true;
  }
  function applyAngle() {
    var it = selItem(); if (!it) return;
    var r = roomById(ui.sel.roomId);
    var a = Number($('angle-input').value);
    if (!isFinite(a)) a = 0;
    pushHistory();
    setItemAngle(it, r, a);
    closeAngle();
    updateSelBar(); drawPlan(); save();
    toast('الزاوية بقت ' + Math.round(normDeg(it.rot)) + '°');
  }
  $('btn-angle').addEventListener('click', openAngle);
  $('btn-angle-cancel').addEventListener('click', closeAngle);
  $('angle-backdrop').addEventListener('click', closeAngle);
  $('btn-angle-apply').addEventListener('click', applyAngle);
  $('angle-input').addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); applyAngle(); } });
  Array.prototype.forEach.call(document.querySelectorAll('#angle-chips [data-ang]'), function (b) {
    b.addEventListener('click', function () {
      $('angle-input').value = b.getAttribute('data-ang');
      Array.prototype.forEach.call(document.querySelectorAll('#angle-chips [data-ang]'), function (x) {
        x.classList.toggle('on', x === b);
      });
    });
  });

  /* الرجوع والتقدّم + اللزق على الشبكة */
  $('btn-undo').addEventListener('click', undoStep);
  $('btn-redo').addEventListener('click', redoStep);
  $('btn-snap').addEventListener('click', function () {
    snapOn = !snapOn;
    try { localStorage.setItem('ahmod.snap', snapOn ? '1' : '0'); } catch (e) {}
    $('btn-snap').classList.toggle('on', snapOn);
    toast(snapOn ? 'اللزق على الشبكة شغال' : 'اللزق على الشبكة مقفول — تحريك حر');
    drawPlan();
  });
  document.addEventListener('keydown', function (e) {
    if (!(e.ctrlKey || e.metaKey)) return;
    var k = (e.key || '').toLowerCase();
    if (k === 'z' && !e.shiftKey) { e.preventDefault(); undoStep(); }
    else if (k === 'y' || (k === 'z' && e.shiftKey)) { e.preventDefault(); redoStep(); }
  });
  function resizeItem(delta) {
    var it = selItem(); if (!it) return;
    var r = roomById(ui.sel.roomId);
    pushHistory();
    var nw = Math.max(MIN_SIZE, it.w + delta);
    if (it.x + nw > r.w) nw = Math.max(MIN_SIZE, r.w - it.x);
    it.w = nw;
    snapItem(it, r);
    updateSelBar(); drawPlan(); save();
  }
  $('btn-chairs').addEventListener('click', function () {
    var it = selItem(); if (!it) return;
    var r = roomById(ui.sel.roomId); if (!r) return;
    if (it.realChairs) { toast('الكراسي مركبة حوالين الترابيزة — اسحبها زي ما تحب'); return; }
    pushHistory();
    var res = chairsAround(it, r);
    if (!res.made) { toast('مفيش مكان للكراسي — بعّد الترابيزة عن الحيطة'); return; }
    toast('اتحط ' + res.made + ' كراسي' + (res.skipped ? '، و' + res.skipped + ' مش لاقيين مكان' : ''));
    updateSelBar(); drawPlan();
  });
  $('btn-wider').addEventListener('click', function () { resizeItem(10); });
  $('btn-narrower').addEventListener('click', function () { resizeItem(-10); });
  $('btn-delete').addEventListener('click', function () {
    var it = selItem(); if (!it) return;
    var r = roomById(ui.sel.roomId);
    pushHistory();
    r.items = r.items.filter(function (x) { return x !== it; });
    ui.sel = null; updateSelBar(); drawPlan(); save();
    toast('اتشالت');
  });
  $('btn-edit-room').addEventListener('click', function () { openRoomDialog('edit'); });
  /* لف الأوضة ٩٠°: بنبدّل العرض والطول ونلف العفش جواها.
     لو على الأوضة حيطة أو باب/شباك بنرفض، لأن الحيطة والفتحة مربوطين بإحداثيات. */
  function rotateRoom90(r) {
    var att = roomAttach(r);
    var ids = att.walls.map(function (w) { return w.id; });
    var hasOpen = opensArr().some(function (o) { return ids.indexOf(o.wallId) >= 0; });
    if (att.walls.length || hasOpen) { toast('الأوضة عليها حيطة أو باب — امسحهم الأول وبعدين لفها'); return; }
    pushHistory();
    var oldW = r.w, oldH = r.h;
    r.w = oldH; r.h = oldW;
    (r.items || []).forEach(function (it) {
      var iw = it.w, ih = it.h, ix = it.x, iy = it.y;
      it.w = ih; it.h = iw;
      it.x = Math.max(0, Math.min(r.w - it.w, oldH - iy - ih));
      it.y = Math.max(0, Math.min(r.h - it.h, ix));
      it.rot = ((it.rot || 0) + 90) % 360;
    });
    save(); drawPlan(); updateSelBar();
    toast('الأوضة اتلفت ٩٠°');
  }
  $('btn-rotate-room').addEventListener('click', function () {
    if (!ui.sel || ui.sel.type !== 'room') return;
    var r = state.rooms.filter(function (x) { return x.id === ui.sel.id; })[0];
    if (r) rotateRoom90(r);
  });
  $('btn-delete-room').addEventListener('click', function () {
    if (!ui.sel || ui.sel.type !== 'room') return;
    pushHistory();
    state.rooms = state.rooms.filter(function (x) { return x.id !== ui.sel.id; });
    ui.sel = null;
    updateSelBar(); drawPlan(); save();
    toast('الأوضة اتشالت');
  });
  $('btn-dialog-delete').addEventListener('click', function () {
    if (!ui.sel || ui.sel.type !== 'room') { closeOverlay(); return; }
    pushHistory();
    state.rooms = state.rooms.filter(function (x) { return x.id !== ui.sel.id; });
    ui.sel = null;
    closeOverlay(); updateSelBar(); drawPlan(); save();
    toast('الأوضة اتشالت');
  });

  if ($('btn-sub')) $('btn-sub').addEventListener('click', function () { showPay(); });
  if ($('btn-share')) $('btn-share').addEventListener('click', openShare);
  if ($('btn-share-close')) $('btn-share-close').addEventListener('click', function () {
    $('share-backdrop').hidden = true; $('share-dialog').hidden = true;
  });
  if ($('share-backdrop')) $('share-backdrop').addEventListener('click', function () {
    $('share-backdrop').hidden = true; $('share-dialog').hidden = true;
  });
  if ($('btn-share-copy')) $('btn-share-copy').addEventListener('click', function () {
    copyText($('share-link').value, 'اللينك اتنسخ');
  });

  window.addEventListener('resize', function () { resizeCanvas(); drawPlan(); });
  window.addEventListener('orientationchange', function () { setTimeout(function () { resizeCanvas(); drawPlan(); }, 250); });
  ['in-name', 'in-w', 'in-h'].forEach(function (id) {
    $(id).addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); saveRoomDialog(); } });
  });

  updateAcctBtn();

  /* ---------------- البداية ---------------- */
  if (qs && qs.get('test') === '1') {
    var res = metricTest();
    var box = document.createElement('div');
    box.style.cssText = 'position:fixed;inset:0;z-index:999;background:#f7f5f0;padding:14px;overflow:auto;font-family:system-ui,Tahoma,sans-serif;direction:rtl';
    var html = '<h3 style="margin:0 0 10px">اختبار المقاسات — ١ وحدة = ١ سم</h3>';
    var pass = 0;
    res.forEach(function (t) {
      if (t.pass) pass++;
      html += '<div style="background:#fff;border:1px solid ' + (t.pass ? '#cbe0d4' : '#f0d9d3') + ';border-radius:10px;padding:8px 10px;margin-bottom:6px;font-size:13px">'
        + '<b style="color:' + (t.pass ? '#1f6f4a' : '#a8341f') + '">' + (t.pass ? '✓' : '✗') + '</b> '
        + t.name + '<div style="color:#6b6f68;direction:ltr;text-align:right;font-size:12px">got ' + t.got + ' · want ' + t.want + '</div></div>';
    });
    html += '<div style="font-weight:700;margin-top:8px;color:' + (pass === res.length ? '#1f6f4a' : '#a8341f') + '">' + pass + ' / ' + res.length + ' ناجح</div>';
    box.innerHTML = html;
    document.body.appendChild(box);
    return;
  }
  if (viewSlug) {
    enterViewMode(viewSlug);
    trackVisit();
    window.addEventListener('resize', function () { resizeCanvas(); drawPlan(); });
    return;
  }
  bootProjects();
  var oerr = (window.Cloud && window.Cloud.oauthError) ? window.Cloud.oauthError() : '';
  if (oerr) {
    try { history.replaceState(null, '', location.pathname); } catch (e) {}
    setTimeout(function () {
      openLogin();
      authErr(/not enabled|Unsupported provider|provider is not enabled/i.test(oerr)
        ? 'الدخول بجوجل لسه مش مفعّل — استخدم الإيميل تحت دلوقتي'
        : 'مش عارف أدخّلك بجوجل — جرّب تاني');
    }, 700);
  }
  bootCloud();
  trackVisit();
  if (copySlug) setTimeout(function () { importShared(copySlug); }, 400);
  window.addEventListener('pagehide', cloudFlush);
  document.addEventListener('visibilitychange', function () { if (document.hidden) cloudFlush(); });
  $('project-name').value = state.project || '';
  if ($('btn-snap')) $('btn-snap').classList.toggle('on', snapOn);
  hist = [snapNow()];
  hi = 0;
  updateUndoBtns();
  if (state.rooms.length) {
    setTimeout(function () { toast('رجعنا آخر مشروع: ' + (state.project || 'من غير اسم')); }, 900);
  }
  window.addEventListener('pagehide', saveNow);
  document.addEventListener('visibilitychange', function () { if (document.hidden) saveNow(); });
  renderFloors();
  resizeCanvas();
  if (state.rooms.length) fitView();
  drawPlan();
  if (!state.rooms.length) setTimeout(function () { toast('ابدأ: اضغط «+ إضافة» واختار أوضة من المكتبة'); }, 700);

})();
