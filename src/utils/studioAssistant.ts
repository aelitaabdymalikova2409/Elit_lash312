import { StudioConfig } from '../data/studioData';
import { Language } from '../data/translations';

export interface AssistantReply {
  text: string;
  suggestions: string[];
}

function normalize(input: string): string {
  return input
    .toLowerCase()
    .replace(/ё/g, 'е')
    .replace(/[^\p{L}\p{N}\s+-]/gu, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function hasAny(text: string, keywords: string[]): boolean {
  return keywords.some((kw) => text.includes(kw));
}

function findService(config: StudioConfig, id: string) {
  return config.services.find((s) => s.id === id);
}

export function generateStudioReply(
  userInput: string,
  language: Language,
  config: StudioConfig
): AssistantReply {
  const q = normalize(userInput);

  const lashExt = findService(config, 'lash-extensions');
  const ledLash = findService(config, 'led-lashes');
  const lashLam = findService(config, 'lash-lamination');
  const browLam = findService(config, 'brow-lamination');
  const sugaring = findService(config, 'sugaring');
  const removal = findService(config, 'lash-removal');

  const isGreeting =
    hasAny(q, [
      'привет',
      'здравствуй',
      'добрый',
      'салам',
      'саламат',
      'hello',
      'hi',
      'hey',
      'good morning',
      'good evening',
    ]) && q.split(' ').length <= 4;

  const asksPriceAll = hasAny(q, [
    'прайс',
    'цены',
    'все цены',
    'стоимость',
    'сколько стоит',
    'услуги',
    'баалар',
    'баасы',
    'канча турат',
    'кызматтар',
    'price',
    'pricing',
    'cost',
    'how much',
    'menu',
    'services',
  ]);

  const asksLed = hasAny(q, [
    'led',
    'лед',
    'светодиод',
    'аллерг',
    'чувствитель',
    'слез',
    'держится дольше',
    'стойк',
    'кызар',
    'fume',
    'sensitive',
    'allergy',
  ]);

  const asksVolume = hasAny(q, [
    'объем',
    'объём',
    'classic',
    'классик',
    '2d',
    '3d',
    '4d',
    '5d',
    'подобрать',
    'выбрать',
    'какой лучше',
    'наращиван',
    'натуральн',
    'көлөм',
    'кирпик өстүр',
    'кайсынысы',
    'volume',
    'extension',
    'choose',
    'natural',
  ]);

  const asksLashLamination = hasAny(q, [
    'ламинирование ресниц',
    'ламинация ресниц',
    'лифтинг ресниц',
    'завиток',
    'кератин',
    'кирпик ламинация',
    'lash lamination',
    'lash lift',
  ]);

  const asksBrows = hasAny(q, [
    'бров',
    'каш',
    'brow',
    'архитектур',
    'укладк',
  ]);

  const asksSugaring = hasAny(q, [
    'шугаринг',
    'депиляц',
    'сахар',
    'бикини',
    'ноги',
    'руки',
    'подмыш',
    'гладк',
    'sugaring',
    'wax',
    'bikini',
  ]);

  const asksRemoval = hasAny(q, [
    'снят',
    'снять',
    'ремувер',
    'алуу',
    'алып салуу',
    'remov',
  ]);

  const asksAftercare = hasAny(q, [
    'уход',
    'после',
    'мыть',
    'умывать',
    'баня',
    'сауна',
    'масло',
    'нельзя',
    'правил',
    'подготов',
    'кам көр',
    'кийин',
    'болбойт',
    'aftercare',
    'care',
    'wash',
    'oil',
    'avoid',
  ]);

  const asksMaster = hasAny(q, [
    'мастер',
    'опыт',
    'москв',
    'сша',
    'стериль',
    'инструмент',
    'безопас',
    'чебер',
    'тажрыйба',
    'стерилд',
    'master',
    'experience',
    'moscow',
    'usa',
    'steril',
    'safe',
  ]);

  const asksAddressOrBook = hasAny(q, [
    'адрес',
    'где',
    'находитесь',
    'карта',
    'гагарин',
    'рабочий',
    'график',
    'часы',
    'время',
    'запис',
    'окошк',
    'телефон',
    'whatsapp',
    'ватсап',
    'дарек',
    'кайда',
    'иш убак',
    'жазыл',
    'address',
    'where',
    'location',
    'map',
    'hours',
    'open',
    'book',
    'appointment',
  ]);

  if (language === 'ky') {
    if (isGreeting) {
      return {
        text: `Саламатсызбы! Мен ${config.contacts.studioName} студиясынын консультантымын. Сизге кирпик көлөмүн тандоого, LED-өстүрүүнүн артыкчылыгын түшүндүрүүгө, бааларды жана даректи айтууга кубанычтамын.`,
        suggestions: [
          'Кирпик көлөмүн тандоо',
          'LED-өстүрүү деген эмне?',
          'Баалар жана дарек',
        ],
      };
    }

    if (asksLed) {
      const variants = ledLash?.variants?.map((v) => `${v.label} — ${v.price}`).join(', ');
      return {
        text: `LED-кирпик өстүрүү — муздак коопсуз LED-нуру менен желимди 1–2 секундда катыруу технологиясы. Көздү ачыштырбайт, бууланбайт, процедурадан кийин дароо сууга тийгизүүгө болот жана 7–8 жумага чейин кармалат.\n\nБаасы: ${ledLash?.price || 'өстүрүүгө +200 сом'}${variants ? ` (${variants})` : ''}.`,
        suggestions: ['Процедурадан кийинки кам көрүү', 'Кадимки өстүрүүнүн баалары', 'Онлайн жазылуу'],
      };
    }

    if (asksVolume) {
      const variants = lashExt?.variants?.map((v) => `${v.label}: ${v.price}`).join('\n• ');
      return {
        text: `Кирпик көлөмүн көзүңүздүн формасына жана табигый кирпиктерге жараша тандайбыз:\n• Classic (1D) — тушь сүйкөгөндөй эң табигый эффект\n• 2D — жеңил, жумшак жана эң популярдуу тандоо\n• 3D — терең жана көрктүү көз караш\n• 4D–5D — ачык жана коюу кечки эффект\n\n${variants ? `Актуалдуу баалар:\n• ${variants}` : `Баасы: ${lashExt?.price || '1 600 сомдон'}`}`,
        suggestions: ['LED-өстүрүү эмнеси менен айырмаланат?', 'Канча убакыт кармалат?', 'Дарек жана жазылуу'],
      };
    }

    if (asksLashLamination) {
      return {
        text: `Кирпик ламинациясы (${lashLam?.price || '1 600 сом'}, ${lashLam?.duration || '60 мүн'}) өз кирпигиңизге табигый ийрилик, терең кара түс жана кератин менен азыктандыруу берет. Натыйжасы 6–8 жумага чейин сакталат.`,
        suggestions: ['Каш ламинациясы', 'Ламинациядан кийинки кам көрүү', 'Дарек жана жазылуу'],
      };
    }

    if (asksBrows) {
      return {
        text: `Каш ламинациясы (${browLam?.price || '1 500 сом'}, ${browLam?.duration || '50 мүн'}) — түктөрдү жумшак тегиздөө, бетке шайкеш архитектура, боёо жана азыктандыруучу кам көрүү. Эртең менен кашыңызды тарап коюу гана жетиштүү болот.`,
        suggestions: ['Кирпик ламинациясы', 'Баардык баалар', 'Дарек жана жазылуу'],
      };
    }

    if (asksSugaring) {
      const variants = sugaring?.variants?.map((v) => `• ${v.label} — ${v.price}`).join('\n');
      return {
        text: `Шугаринг табигый кант пастасы менен эң сезимтал териге да аяр жасалат:\n${variants || `Баасы: ${sugaring?.price || '600 сомдон'}`}\n\nПроцедурадан кийин тери жылмакай болуп, кызаруу дээрлик болбойт.`,
        suggestions: ['Баардык баалар', 'Студиянын стерилдүүлүгү', 'Дарек жана жазылуу'],
      };
    }

    if (asksRemoval) {
      return {
        text: `Башка чебердин кирпигин алуу (${removal?.price || '+200 сом'}, ${removal?.duration || '20 мүн'}) жумшак крем-ремувер менен жасалат — ачыштырбайт жана өз кирпигиңизди жабыркатпайт.`,
        suggestions: ['Жаңыдан кирпик өстүрүү', 'Кирпик ламинациясы', 'Дарек жана жазылуу'],
      };
    }

    if (asksAftercare) {
      return {
        text: `Процедурадан кийинки негизги эрежелер:\n• Кадимки өстүрүүдөн кийин алгачкы 24 саатта саунага барбаңыз; LED-өстүрүүдө сууга тийгизүүгө дароо болот.\n• Көз айланасына майлуу крем жана май негизиндеги косметика колдонбоңуз.\n• Күн сайын кирпикти атайын щётка менен таза тарап туруңуз.\n• Ламинациядан кийин биринчи 24 саат кургак кармоо натыйжаны бекемдейт.`,
        suggestions: ['LED-өстүрүү жөнүндө', 'Баардык баалар', 'Дарек жана жазылуу'],
      };
    }

    if (asksMaster) {
      return {
        text: `Elit_lash Studio чебери ${config.about.experienceYears} тажрыйбага ээ (${config.about.geography}). Бардык пинцеттер крафт-пакеттерде кургак ысык стерилизациядан өтөт, ар бир конокко бир жолку материалдар жана сертификатталган гипоаллергендүү каражаттар колдонулат.`,
        suggestions: ['Кирпик көлөмүн тандоо', 'Баардык баалар', 'Дарек жана жазылуу'],
      };
    }

    if (asksPriceAll) {
      const list = config.services
        .map((s) => `• ${s.title} — ${s.price} (${s.duration})`)
        .join('\n');
      return {
        text: `Студиянын актуалдуу кызматтары жана баалары:\n${list}\n\nКайсы процедурага жазылгыңыз келет?`,
        suggestions: ['Кирпик көлөмүн тандоо', 'LED-өстүрүү деген эмне?', 'Дарек жана жазылуу'],
      };
    }

    if (asksAddressOrBook) {
      return {
        text: `Биздин дарек: ${config.contacts.fullAddress}.\nИш убактысы: ${config.contacts.workingHours}.\nТелефон / WhatsApp: ${config.contacts.phoneDisplay}.\n\nТөмөндөгү «WhatsApp аркылуу жазылуу» баскычын бассаңыз, бош убакытты дароо тандап беребиз.`,
        suggestions: ['Баардык баалар', 'Кирпик көлөмүн тандоо', 'LED-өстүрүү жөнүндө'],
      };
    }

    return {
      text: `Сурооңуз үчүн рахмат! Мен сизге кирпик өстүрүү (Classic–5D), LED-технология, ламинация, шугаринг, баалар жана ${config.contacts.streetAddress} дареги боюнча кеңеш бере алам. Төмөнкү темалардын бирин тандаңыз же так убакытты билүү үчүн WhatsApp аркылуу жазыңыз.`,
      suggestions: ['Баардык баалар', 'Кирпик көлөмүн тандоо', 'Дарек жана жазылуу'],
    };
  }

  if (language === 'en') {
    if (isGreeting) {
      return {
        text: `Hello! I am the ${config.contacts.studioName} beauty guide. I can help you choose the right lash volume, compare Classic vs. LED extensions, share exact pricing, or guide you to our studio in Bishkek.`,
        suggestions: [
          'Help me choose lash volume',
          'What is LED lash extension?',
          'Prices & studio address',
        ],
      };
    }

    if (asksLed) {
      const variants = ledLash?.variants?.map((v) => `${v.label} — ${v.price}`).join(', ');
      return {
        text: `LED Eyelash Extensions cure adhesive in 1–2 seconds using a safe cool LED beam. There are zero fumes or eye irritation, no 24-hour water restrictions, and retention lasts up to 7–8 weeks.\n\nPrice: ${ledLash?.price || '+200 KGS to any set'}${variants ? ` (${variants})` : ''}.`,
        suggestions: ['Aftercare tips', 'Compare Classic–5D pricing', 'Address & booking'],
      };
    }

    if (asksVolume) {
      const variants = lashExt?.variants?.map((v) => `${v.label}: ${v.price}`).join('\n• ');
      return {
        text: `We tailor every lash set to your eye shape and natural lash strength:\n• Classic (1D) — natural mascara-like definition\n• 2D Volume — soft, airy, our most requested everyday look\n• 3D Volume — fuller, expressive framing\n• 4D–5D Volume — bold, glamorous density\n\n${variants ? `Current rates:\n• ${variants}` : `Price: ${lashExt?.price || 'from 1,600 KGS'}`}`,
        suggestions: ['What is LED lash extension?', 'Aftercare tips', 'Address & booking'],
      };
    }

    if (asksLashLamination) {
      return {
        text: `Lash Lamination & Lift (${lashLam?.price || '1,600 KGS'}, ${lashLam?.duration || '60 min'}) creates a smooth natural curl, rich tint, and keratin boost that keeps your own lashes lifted and glossy for 6–8 weeks.`,
        suggestions: ['Brow lamination details', 'All prices', 'Address & booking'],
      };
    }

    if (asksBrows) {
      return {
        text: `Brow Lamination (${browLam?.price || '1,500 KGS'}, ${browLam?.duration || '50 min'}) includes gentle hair alignment, bespoke brow mapping, custom tinting, and deep conditioning for effortless, feathered brows.`,
        suggestions: ['Lash lamination details', 'All prices', 'Address & booking'],
      };
    }

    if (asksSugaring) {
      const variants = sugaring?.variants?.map((v) => `• ${v.label} — ${v.price}`).join('\n');
      return {
        text: `Our gentle organic sugar paste hair removal is ideal even for sensitive skin:\n${variants || `Price: ${sugaring?.price || 'from 600 KGS'}`}`,
        suggestions: ['All prices', 'Hygiene & master experience', 'Address & booking'],
      };
    }

    if (asksRemoval) {
      return {
        text: `Removal of another artist’s extensions (${removal?.price || '+200 KGS'}, ${removal?.duration || '20 min'}) uses a gentle cream remover — zero stinging, pulling, or damage to your natural lashes.`,
        suggestions: ['Book new lash set', 'Lash lamination', 'Address & booking'],
      };
    }

    if (asksAftercare) {
      return {
        text: `Key aftercare guidelines:\n• Avoid steam rooms and saunas for the first 24 hours after classic extensions (with LED extensions, water contact is safe immediately).\n• Use oil-free cleansers around the eyes.\n• Gently brush lashes daily with a clean spoolie.\n• Keep laminated lashes/brows dry for the first 24 hours for maximum hold.`,
        suggestions: ['What is LED lash extension?', 'All prices', 'Address & booking'],
      };
    }

    if (asksMaster) {
      return {
        text: `Our lead master has ${config.about.experienceYears} of professional experience (${config.about.geography}). All tweezers undergo dry-heat sterilization in sealed pouches, and we use single-use disposables and certified hypoallergenic materials for every guest.`,
        suggestions: ['Help me choose lash volume', 'All prices', 'Address & booking'],
      };
    }

    if (asksPriceAll) {
      const list = config.services
        .map((s) => `• ${s.title} — ${s.price} (${s.duration})`)
        .join('\n');
      return {
        text: `Current treatment menu at ${config.contacts.studioName}:\n${list}\n\nWhich treatment would you like to learn more about?`,
        suggestions: ['Help me choose lash volume', 'What is LED lash extension?', 'Address & booking'],
      };
    }

    if (asksAddressOrBook) {
      return {
        text: `Studio Address: ${config.contacts.fullAddress}.\nHours: ${config.contacts.workingHours}.\nPhone / WhatsApp: ${config.contacts.phoneDisplay}.\n\nTap "Book via WhatsApp" below to check open slots directly with the master.`,
        suggestions: ['All prices', 'Help me choose lash volume', 'What is LED lash extension?'],
      };
    }

    return {
      text: `Thank you for your question! I can help with Classic–5D lash extensions, LED technology, lash & brow lamination, sugaring, current prices, and directions to ${config.contacts.streetAddress}. Pick a topic below or message us on WhatsApp to reserve your visit.`,
      suggestions: ['All prices', 'Help me choose lash volume', 'Address & booking'],
    };
  }

  // Russian (default)
  if (isGreeting) {
    return {
      text: `Здравствуйте! Я виртуальный консультант ${config.contacts.studioName}. Помогу подобрать идеальный объём ресниц, расскажу о LED-наращивании, ламинировании, ценах и подскажу, как добраться до студии.`,
      suggestions: [
        'Подобрать объём ресниц',
        'Что такое LED-наращивание?',
        'Цены и адрес студии',
      ],
    };
  }

  if (asksLed) {
    const variants = ledLash?.variants?.map((v) => `${v.label} — ${v.price}`).join(', ');
    return {
      text: `LED-наращивание — это мгновенная полимеризация клея за 1–2 секунды под безопасным холодным LED-лучом. Нет резких испарений и покраснения глаз, можно умываться сразу после процедуры, а стойкость достигает 7–8 недель.\n\nСтоимость: ${ledLash?.price || '+200 сом к наращиванию'}${variants ? ` (${variants})` : ''}.`,
      suggestions: ['Уход после процедуры', 'Сравнить с Classic–5D', 'Адрес и запись'],
    };
  }

  if (asksVolume) {
    const variants = lashExt?.variants?.map((v) => `${v.label}: ${v.price}`).join('\n• ');
    return {
      text: `Мы подбираем объём индивидуально под разрез глаз и густоту родных ресниц:\n• Classic (1D) — эффект лёгкой туши и максимальная естественность\n• 2D объём — воздушная мягкость, самый популярный вариант на каждый день\n• 3D объём — выразительный пушистый акцент\n• 4D–5D — глубокий яркий взгляд\n\n${variants ? `Актуальный прайс:\n• ${variants}` : `Стоимость: ${lashExt?.price || 'от 1 600 сом'}`}`,
      suggestions: ['Что такое LED-наращивание?', 'Уход после процедуры', 'Адрес и запись'],
    };
  }

  if (asksLashLamination) {
    return {
      text: `Ламинирование ресниц (${lashLam?.price || '1 600 сом'}, ${lashLam?.duration || '60 мин'}) придаёт естественный изгиб, насыщенный цвет и укрепляет ресницы кератиновым комплексом. Эффект сохраняется 6–8 недель без туши.`,
      suggestions: ['Ламинирование бровей', 'Показать все цены', 'Адрес и запись'],
    };
  }

  if (asksBrows) {
    return {
      text: `Ламинирование бровей (${browLam?.price || '1 500 сом'}, ${browLam?.duration || '50 мин'}) включает мягкую укладку волосков, гармоничную архитектуру формы, стойкое окрашивание и уход. Утром достаточно просто расчесать брови щёточкой.`,
      suggestions: ['Ламинирование ресниц', 'Показать все цены', 'Адрес и запись'],
    };
  }

  if (asksSugaring) {
    const variants = sugaring?.variants?.map((v) => `• ${v.label} — ${v.price}`).join('\n');
    return {
      text: `Шугаринг выполняется натуральной сахарной пастой бережно и без раздражения даже для чувствительной кожи:\n${variants || `Стоимость: ${sugaring?.price || 'от 600 сом'}`}`,
      suggestions: ['Показать все цены', 'О мастере и стерильности', 'Адрес и запись'],
    };
  }

  if (asksRemoval) {
    return {
      text: `Снятие чужого наращивания (${removal?.price || '+200 сом'}, ${removal?.duration || '20 мин'}) проводится мягким кремовым ремувером без щипания и вреда для родных ресниц, с увлажняющим уходом в конце.`,
      suggestions: ['Подобрать объём ресниц', 'Ламинирование ресниц', 'Адрес и запись'],
    };
  }

  if (asksAftercare) {
    return {
      text: `Рекомендации по уходу:\n• После обычного наращивания избегайте сауны и горячего пара первые 24 часа (при LED-наращивании контакт с водой возможен сразу).\n• Не используйте жирные кремы и двухфазные средства на масляной основе в зоне век.\n• Ежедневно аккуратно расчёсывайте ресницы чистой щёточкой.\n• После ламинирования не мочите ресницы и брови первые 24 часа для закрепления изгиба.`,
      suggestions: ['Что такое LED-наращивание?', 'Показать все цены', 'Адрес и запись'],
    };
  }

  if (asksMaster) {
    return {
      text: `В ${config.contacts.studioName} работает мастер с опытом ${config.about.experienceYears} (${config.about.geography}). Все пинцеты проходят сухожаровую стерилизацию в крафт-пакетах, используются одноразовые расходники и гипоаллергенные материалы премиум-класса.`,
      suggestions: ['Подобрать объём ресниц', 'Показать все цены', 'Адрес и запись'],
    };
  }

  if (asksPriceAll) {
    const list = config.services
      .map((s) => `• ${s.title} — ${s.price} (${s.duration})`)
      .join('\n');
    return {
      text: `Актуальный прайс студии ${config.contacts.studioName}:\n${list}\n\nНапишите, какая процедура вам интересна, и я расскажу подробнее!`,
      suggestions: ['Подобрать объём ресниц', 'Что такое LED-наращивание?', 'Адрес и запись'],
    };
  }

  if (asksAddressOrBook) {
    return {
      text: `Мы находимся по адресу: ${config.contacts.fullAddress}.\nГрафик работы: ${config.contacts.workingHours}.\nТелефон / WhatsApp: ${config.contacts.phoneDisplay}.\n\nНажмите кнопку «Записаться в WhatsApp» ниже — мастер подберёт для вас удобное время.`,
      suggestions: ['Показать все цены', 'Подобрать объём ресниц', 'Что такое LED-наращивание?'],
    };
  }

  return {
    text: `Спасибо за вопрос! Я с радостью подскажу по наращиванию ресниц (Classic–5D), LED-технологии, ламинированию, шугарингу, ценам и записи по адресу ${config.contacts.streetAddress}. Выберите тему ниже или напишите в WhatsApp для подбора точного времени.`,
    suggestions: ['Показать все цены', 'Подобрать объём ресниц', 'Адрес и запись'],
  };
}
