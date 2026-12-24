/* Arap ülkelerindeki büyük şehirlerin Arapça adları (Arapça arayüzde gösterilir ve aranır) */
window.YEREL_AD = { ar: {} };
(function (o) { for (const u in o) for (const s of o[u].split(";")) { const [a, y] = s.split("="); window.YEREL_AD.ar[u + ":" + a] = y; } })({
  SA: "Riyadh=الرياض;Jeddah=جدة;Makkah (Mecca)=مكة المكرمة;Madinah (Medina)=المدينة المنورة;Dammam=الدمام;Ta'if=الطائف;Tabuk=تبوك;Al Kharj=الخرج;Buraydah=بريدة;Khamis Mushait=خميس مشيط;Al Hufuf=الهفوف;Al Mubarraz=المبرز;Hafar Al-Batin=حفر الباطن;Ha'il=حائل;Najran=نجران;Al Jubayl=الجبيل;Abha=أبها;Yanbu=ينبع;Khobar=الخبر;Arar=عرعر;Sakakah=سكاكا;Jizan=جازان;Qurayyat=القريات;Dhahran=الظهران;Al Qatif=القطيف",
  EG: "Cairo (Al Qahirah)=القاهرة;Alexandria=الإسكندرية;Giza=الجيزة;Port Said=بورسعيد;Suez=السويس;Al Mahallah al Kubra=المحلة الكبرى;Luxor=الأقصر;Asyut=أسيوط;Al Mansurah=المنصورة;Tanda=طنطا;Al Fayyum=الفيوم;Zagazig=الزقازيق;Ismailia=الإسماعيلية;Kafr ad Dawwar=كفر الدوار;Aswan=أسوان;Qina=قنا;Halwan=حلوان;Damanhur=دمنهور;Al Minya=المنيا;Idku=إدكو;Sohag=سوهاج;New Cairo=القاهرة الجديدة;Bani Suwayf=بني سويف;Shibin al Kawm=شبين الكوم;Banha=بنها;Talkha=طلخا",
  IQ: "Baghdad=بغداد;Basrah=البصرة;Mosul=الموصل;Erbil=أربيل;Abu Ghurayb=أبو غريب;As Sulaymaniyah=السليمانية;Kirkuk=كركوك;Najaf=النجف;Karbala=كربلاء;Nasiriyah=الناصرية;Al Amarah=العمارة;Ad Diwaniyah=الديوانية;Al Kut=الكوت;Al Hillah=الحلة;Dihok=دهوك;Ramadi=الرمادي;Al Fallujah=الفلوجة;Samarra=سامراء",
  DZ: "Algiers=الجزائر;Boumerdas=بومرداس;Oran=وهران;Tebessa=تبسة;Constantine=قسنطينة;Biskra=بسكرة;Setif=سطيف;Batna=باتنة;Bab Ezzouar=باب الزوار;Annaba=عنابة;Sidi Bel Abbes=سيدي بلعباس;Blida=البليدة;Tiaret=تيارت;Chlef=الشلف;Bordj Bou Arreridj=برج بوعريريج;Ech Chettia=الشطية",
  MA: "Casablanca=الدار البيضاء;Rabat=الرباط;Fes=فاس;Sale=سلا;Marrakesh=مراكش;Agadir=أكادير;Tangier=طنجة;Meknes=مكناس;Oujda-Angad=وجدة;Al Hoceima=الحسيمة;Kenitra=القنيطرة;Tetouan=تطوان;Temara=تمارة;Safi=آسفي;Sale Al Jadida=سلا الجديدة;Mohammedia=المحمدية",
  TN: "Tunis=تونس;Sfax=صفاقس;Sousse=سوسة;Kairouan=القيروان;Bizerte=بنزرت;Gabes=قابس;Ariana=أريانة;Kasserine=القصرين;Gafsa=قفصة;La Goulette=حلق الوادي",
  LY: "Tripoli=طرابلس;Benghazi=بنغازي;Misratah=مصراتة;Tarhuna=ترهونة;Al Khums=الخمس;Az Zawiyah=الزاوية;Ajdabiya=أجدابيا;Al Ajaylat=العجيلات",
  SD: "Khartoum=الخرطوم;Omdurman=أم درمان;Nyala=نيالا;Port Sudan=بورتسودان;Kassala=كسلا;El Obeid=الأبيض;Al Qadarif=القضارف;Kosti=كوستي;Wad Medani=ود مدني",
  SY: "Aleppo=حلب;Damascus=دمشق;Homs=حمص;Hamah=حماة;Latakia=اللاذقية;Deir ez-Zor=دير الزور;Ar Raqqah=الرقة;Al Bab=الباب;Idlib=إدلب;Douma=دوما",
  JO: "Amman=عمّان;Zarqa=الزرقاء;Irbid=إربد;Russeifa=الرصيفة;Wadi as Sir=وادي السير;Ajlun=عجلون;Aqaba=العقبة",
  LB: "Beirut=بيروت;Tripoli=طرابلس;Sidon=صيدا;Tyre=صور;Nabatiye et Tahta=النبطية;Habbouch=حبوش;Jounieh=جونية",
  PS: "Al Quds (Jerusalem)=القدس;Gaza=غزة;Khan Yunis=خان يونس;Jabalya=جباليا;Hebron=الخليل;Nablus=نابلس;Rafah=رفح;Dayr al Balah=دير البلح;Bayt Lahya=بيت لاهيا;Tulkarm=طولكرم;Qalqilyah=قلقيلية;Yuta=يطا;Al Birah=البيرة;Ramallah=رام الله;Janin=جنين;Bethlehem=بيت لحم;Jericho=أريحا",
  YE: "Sanaa=صنعاء;Al Hudaydah=الحديدة;Ta'izz=تعز;Aden=عدن;Mukalla=المكلا;Ibb=إب;Dhamar=ذمار;Amran=عمران;Sayyan=سيان;Zabid=زبيد",
  AE: "Dubai=دبي;Sharjah=الشارقة;Abu Dhabi=أبوظبي;Ajman City=عجمان;Ras Al Khaimah City=رأس الخيمة;Musaffah=مصفح;Al Fujairah City=الفجيرة;Khalifah A City=مدينة خليفة أ;Al Ain City=العين;Umm Al Quwain City=أم القيوين",
  KW: "Al Ahmadi=الأحمدي;Hawalli=حولي;Sabah as Salim=صباح السالم;Al Farwaniyah=الفروانية;Al Fahahil=الفحيحيل;Kuwait City=مدينة الكويت;Ar Riqqah=الرقة",
  QA: "Doha=الدوحة;Ar Rayyan=الريان;Umm Salal Muhammad=أم صلال محمد;Al Wakrah=الوكرة;Al Khawr=الخور;Ash Shihaniyah=الشيحانية",
  BH: "Manama=المنامة;Al Muharraq=المحرق;Ar Rifa=الرفاع;Dar Kulayb=دار كليب;Madinat Hamad=مدينة حمد;Madinat Isa=مدينة عيسى",
  OM: "Muscat=مسقط;Seeb=السيب;Salalah=صلالة;Bawshar=بوشر;Sohar=صحار;As Suwayq=السويق;Ibri=عبري;Saham=صحم",
  MR: "Nouakchott=نواكشوط;Nouadhibou=نواذيبو;Nema=النعمة;Kaedi=كيهيدي", SO: "Mogadishu=مقديشو;Hargeysa=هرجيسا;Berbera=بربرة;Kismayo=كيسمايو;Marka=مركة", DJ: "Djibouti=جيبوتي;Ali Sabieh=علي صبيح", KM: "Moroni=موروني;Moutsamoudou=موتسامودو"
});
