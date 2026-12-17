/* Krabi ReWild 2027 · festival app content.
   This is the one file to edit: festival facts, zones, map pins, the programme, merch and notices.
   Text that visitors read has an English (en) and a Thai (th) version. */
window.REWILD = {

  /* PREVIEW MODE. While true the app shows the example programme and example merch below,
     with a banner saying so and a clock you can move to see the festival "live".
     Set to false before the link is shared with the public: anything still marked sample
     is then hidden and visitors see "coming soon" instead. */
  preview: true,

  /* Optional live programme. Paste the "Publish to the web" CSV link of the programme tab of a
     Google Sheet here and the app reads the programme from the sheet instead of the list below.
     Columns: Day, Start, End, Zone, Spot, Type, Title EN, Title TH, With, Note EN, Note TH, Hide */
  programmeCsv: "",

  festival: {
    days: ["2027-03-26", "2027-03-27", "2027-03-28"],
    open: "08:00",
    close: "22:00",
    venue: {
      en: "Khao To Luang (Spirit Mountain), Chong Phli Soi 6, Ao Nang, Krabi",
      th: "เขาโต๊ะหลวง (Spirit Mountain) ซอยช่องพลี 6 อ่าวนาง กระบี่"
    },
    mapsUrl: "https://www.google.com/maps/search/?api=1&query=Spirit+Mountain+Chong+Phli+Ao+Nang+Krabi",
    ticketsUrl: "",     /* the ticket page, when it is live */
    facebookUrl: "",
    instagramUrl: ""
  },

  /* The six zones. "at" is the pin position on the map, in percent from the left and from the top. */
  zones: [
    { id: "cave-stage", color: "#DE3034", icon: "music", at: [33.6, 47.3],
      name: { en: "Cave Stage", th: "Cave Stage" },
      blurb: { en: "Music and performances under the cliffs, from Thai music and local culture to world music.",
               th: "ดนตรีและการแสดงใต้หน้าผา ทั้งดนตรีไทย วัฒนธรรมท้องถิ่น และดนตรีโลก" } },
    { id: "mind-body", color: "#A8579B", icon: "lotus", at: [86.7, 79.6],
      name: { en: "Mind & Body Garden", th: "Mind & Body Garden" },
      blurb: { en: "Meet Krabi's wellness community: the local teachers, healers and guides who run these three spaces.",
               th: "พบกับชุมชนสายสุขภาพของกระบี่ ทั้งครู ผู้บำบัด และผู้นำกิจกรรมในพื้นที่ ที่ดูแลทั้ง 3 พื้นที่นี้" },
      spots: [
        { name: "Sound Cave", at: [28.2, 5.7], text: { en: "Sound healing, breathwork and meditation inside the cave.", th: "การบำบัดด้วยเสียง การฝึกลมหายใจ และการทำสมาธิภายในถ้ำ" } },
        { name: "Stardome", at: [86.7, 79.6], text: { en: "Yoga in many styles, tai chi and bodywork.", th: "โยคะหลากหลายรูปแบบ ไทชิ และบอดี้เวิร์ก" } },
        { name: "Machetti Wall", at: [76.7, 64.2], text: { en: "Rock climbing and other active sessions.", th: "ปีนผาและกิจกรรมเคลื่อนไหว" } }
      ] },
    { id: "eco-market", color: "#2A8977", icon: "basket", at: [42.5, 79],
      name: { en: "Eco Market", th: "Eco Market" },
      blurb: { en: "Bring an appetite and a tote bag. Food, drinks, crafts and organic produce from Krabi's local communities, all zero waste and plastic free.",
               th: "เตรียมท้องว่างและถุงผ้ามาให้พร้อม อาหาร เครื่องดื่ม งานฝีมือ และผลผลิตออร์แกนิกจากชุมชนท้องถิ่นในกระบี่ ทุกร้านเป็น Zero Waste และไม่ใช้พลาสติก" },
      spots: [
        { name: "Wellness Market", at: [61, 84], text: { en: "Home-grown wellness products from local makers.", th: "ผลิตภัณฑ์เพื่อสุขภาพที่ผลิตโดยคนในพื้นที่" } }
      ] },
    { id: "earth-school", color: "#B97A12", icon: "sprout", at: [7.4, 64.6],
      name: { en: "Earth School", th: "Earth School" },
      blurb: { en: "Learn by doing during the day, then stay on for films in the evening.",
               th: "กลางวันเรียนรู้จากการลงมือทำ ตกเย็นอยู่ชมภาพยนตร์ต่อ" },
      spots: [
        { name: "Nature's Classroom", at: [7.5, 47.3], text: { en: "Practical skills with local experts in the forest.", th: "เรียนทักษะที่ใช้ได้จริงกับผู้รู้ในท้องถิ่นกลางป่า" } },
        { name: "Learning Wheel", at: [7.4, 64.6], text: { en: "Seeds, soil, Thai herbs and other knowledge passed down through families.", th: "เมล็ดพันธุ์ ดิน สมุนไพรไทย และภูมิปัญญาที่ส่งต่อกันในครอบครัว" } },
        { name: "Film for Change", text: { en: "New for 2027: evening films about people making a difference in their communities.", th: "ใหม่ปีนี้ ฉายภาพยนตร์ยามค่ำ เรื่องราวของผู้คนที่สร้างความเปลี่ยนแปลงในชุมชนของตน" } }
      ] },
    { id: "sharing-stage", color: "#D2476A", icon: "talk", at: [14.5, 73.5],
      name: { en: "Sharing Stage", th: "Sharing Stage" },
      blurb: { en: "Sit down with community leaders, researchers and changemakers to talk about Krabi's future. Every session is a two-way conversation.",
               th: "มาพูดคุยกับผู้นำชุมชน นักวิจัย และผู้สร้างการเปลี่ยนแปลง เรื่องอนาคตของกระบี่ ทุกเวทีเป็นการแลกเปลี่ยนสองทาง" } },
    { id: "conservation", color: "#E0662B", icon: "leaf", at: [21.5, 20],
      name: { en: "Conservation Gallery", th: "Conservation Gallery" },
      blurb: { en: "The people protecting Krabi's reefs, seagrass, mangroves and forests, told through photography, art and the projects themselves.",
               th: "เรื่องราวของผู้ดูแลแนวปะการัง หญ้าทะเล ป่าชายเลน และผืนป่าของกระบี่ ผ่านภาพถ่าย งานศิลปะ และโครงการจริง" } }
  ],

  /* Other pins on the map. kind sets the icon: gate, info, wc, waste, merch, care, tree */
  places: [
    { id: "entrance", kind: "gate", at: [20, 89.6], name: { en: "Entrance and tickets", th: "ทางเข้าและจุดรับบัตร" } },
    { id: "info", kind: "info", at: [19.6, 80.8], name: { en: "Info point", th: "จุดประชาสัมพันธ์" } },
    { id: "merch", kind: "merch", at: [17.1, 62.8], name: { en: "Merch stall", th: "ร้านของที่ระลึก" } },
    { id: "waste", kind: "waste", at: [23.2, 83.2], name: { en: "Waste hub", th: "จุดคัดแยกขยะ" } },
    { id: "wc1", kind: "wc", at: [9.7, 85.3], name: { en: "Toilets", th: "ห้องน้ำ" } },
    { id: "wc2", kind: "wc", at: [54.3, 93.9], name: { en: "Toilets", th: "ห้องน้ำ" } },
    { id: "massage", kind: "care", at: [68.9, 85.8], name: { en: "Massage and healing hut", th: "นวดและ Healing Hut" } },
    { id: "icebath", kind: "care", at: [73.2, 78.6], name: { en: "Ice bath", th: "Ice Bath" } },
    { id: "reforest", kind: "tree", at: [20.3, 3.4], name: { en: "Reforestation area", th: "พื้นที่ฟื้นฟูป่า" } }
  ],

  /* Short messages shown at the top of the first screen, newest first.
     Example: { en: "Rain delay: Cave Stage starts 30 minutes late.", th: "..." } */
  notices: [],

  info: {
    tickets: [
      { en: "Event Pass: all three days, all 6 zones", th: "Event Pass เข้างานได้ครบ 3 วัน ทั้ง 6 โซน" },
      { en: "Duo Event Pass: all three days for two people", th: "Duo Event Pass สำหรับ 2 คน เข้างานได้ครบ 3 วัน" },
      { en: "Day Pass: one day of your choice", th: "Day Pass เลือกเข้างาน 1 วัน" },
      { en: "Kid Pass (ages 10 to 16): all three days", th: "Kid Pass สำหรับเด็กอายุ 10–16 ปี เข้างานได้ครบ 3 วัน" },
      { en: "Children under 10: free entry", th: "เด็กอายุต่ำกว่า 10 ปี เข้างานฟรี" }
    ],
    ticketsNote: { en: "Passes don't include food, drinks or products bought at the festival.", th: "บัตรไม่รวมค่าอาหาร เครื่องดื่ม และสินค้าภายในงาน" },
    bring: [
      { en: "A reusable bottle and cup", th: "ขวดน้ำและแก้วส่วนตัว" },
      { en: "A tote bag for the market", th: "ถุงผ้าสำหรับเดินตลาด" },
      { en: "Comfortable shoes and light clothing", th: "รองเท้าที่สวมสบายและเสื้อผ้าเบาสบาย" },
      { en: "A yoga mat, if you have one", th: "เสื่อโยคะ (ถ้ามี)" },
      { en: "Insect repellent", th: "ยากันยุง" }
    ],
    zero: {
      en: "ReWild is a zero-waste festival. Every stall is plastic free, and food and compostable waste goes back into the forest as compost. Sort what you throw away at the waste stations, and leave nothing but footprints.",
      th: "ReWild เป็นเทศกาล Zero Waste ทุกร้านไม่ใช้พลาสติก ขยะอาหารและขยะที่ย่อยสลายได้ถูกนำไปทำปุ๋ยหมักเพื่อคืนสู่ผืนป่า กรุณาแยกขยะที่จุดคัดแยก และพกขวดน้ำ แก้ว และถุงผ้ามาเอง"
    }
  },

  /* MERCH. sample: true means these are placeholders: shown in preview only. */
  merch: {
    sample: true,
    items: [
      { art: "tee", name: { en: "Festival T-shirt", th: "เสื้อยืดเทศกาล" }, price: "", sizes: "S · M · L · XL" },
      { art: "tote", name: { en: "Tote bag", th: "ถุงผ้า" }, price: "" },
      { art: "bottle", name: { en: "Reusable bottle", th: "ขวดน้ำใช้ซ้ำ" }, price: "" },
      { art: "cup", name: { en: "Festival cup", th: "แก้วเทศกาล" }, price: "" }
    ]
  },

  /* PROGRAMME. sample: true means every entry below is an invented example to show how the app
     works. Replace them with the real programme (or connect the sheet above) and set sample to false.
     day: 1 Friday, 2 Saturday, 3 Sunday. type: music, talk, workshop, wellness, film, tour */
  programme: {
    sample: true,
    items: [
      { day: 1, start: "08:30", end: "09:30", zone: "mind-body", spot: "Stardome", type: "wellness", title: { en: "Morning yoga", th: "โยคะยามเช้า" } },
      { day: 1, start: "09:00", end: "10:00", zone: "mind-body", spot: "Sound Cave", type: "wellness", title: { en: "Breathwork and sound bath", th: "ฝึกลมหายใจและซาวด์บาธ" } },
      { day: 1, start: "09:00", end: "12:00", zone: "mind-body", spot: "Machetti Wall", type: "wellness", title: { en: "Rock climbing taster", th: "ทดลองปีนผา" } },
      { day: 1, start: "10:00", end: "12:00", zone: "earth-school", spot: "Nature's Classroom", type: "workshop", title: { en: "Saving native seeds", th: "เก็บเมล็ดพันธุ์พื้นบ้าน" } },
      { day: 1, start: "10:30", end: "11:30", zone: "sharing-stage", type: "talk", title: { en: "Opening conversation: Home Grown", th: "เวทีเปิดงาน Home Grown" } },
      { day: 1, start: "13:00", end: "14:30", zone: "earth-school", spot: "Learning Wheel", type: "workshop", title: { en: "Know your soil", th: "ทำความรู้จักดิน" } },
      { day: 1, start: "13:30", end: "15:00", zone: "sharing-stage", type: "talk", title: { en: "Community rights to land and sea", th: "สิทธิชุมชนในผืนดินและทะเล" } },
      { day: 1, start: "14:00", end: "15:00", zone: "mind-body", spot: "Stardome", type: "wellness", title: { en: "Tai chi", th: "ไทชิ" } },
      { day: 1, start: "15:00", end: "16:30", zone: "conservation", type: "tour", title: { en: "Community reforestation tour", th: "เยี่ยมชมพื้นที่ฟื้นฟูป่าชุมชน" }, note: { en: "Limited places.", th: "รับจำนวนจำกัด" } },
      { day: 1, start: "16:00", end: "17:00", zone: "mind-body", spot: "Sound Cave", type: "wellness", title: { en: "Sound healing", th: "บำบัดด้วยเสียง" } },
      { day: 1, start: "17:00", end: "18:00", zone: "cave-stage", type: "music", title: { en: "Local culture performance", th: "การแสดงวัฒนธรรมท้องถิ่น" } },
      { day: 1, start: "18:30", end: "19:30", zone: "cave-stage", type: "music", title: { en: "Thai music set", th: "ดนตรีไทย" } },
      { day: 1, start: "19:00", end: "20:30", zone: "earth-school", spot: "Film for Change", type: "film", title: { en: "Film for Change screening", th: "ฉายภาพยนตร์ Film for Change" } },
      { day: 1, start: "20:00", end: "21:30", zone: "cave-stage", type: "music", title: { en: "World music under the cliffs", th: "ดนตรีโลกใต้หน้าผา" } },

      { day: 2, start: "08:30", end: "09:30", zone: "mind-body", spot: "Stardome", type: "wellness", title: { en: "Morning flow yoga", th: "โยคะโฟลว์ยามเช้า" } },
      { day: 2, start: "08:30", end: "09:30", zone: "mind-body", spot: "Sound Cave", type: "wellness", title: { en: "Guided meditation", th: "นั่งสมาธิแบบมีผู้นำ" } },
      { day: 2, start: "09:00", end: "12:00", zone: "mind-body", spot: "Machetti Wall", type: "wellness", title: { en: "Rock climbing taster", th: "ทดลองปีนผา" } },
      { day: 2, start: "09:30", end: "11:00", zone: "conservation", type: "tour", title: { en: "Community reforestation tour", th: "เยี่ยมชมพื้นที่ฟื้นฟูป่าชุมชน" }, note: { en: "Limited places.", th: "รับจำนวนจำกัด" } },
      { day: 2, start: "10:00", end: "11:30", zone: "earth-school", spot: "Learning Wheel", type: "workshop", title: { en: "Thai herbs for every day", th: "สมุนไพรไทยใช้ได้ทุกวัน" } },
      { day: 2, start: "10:30", end: "12:00", zone: "sharing-stage", type: "talk", title: { en: "Waste as a resource", th: "ขยะคือทรัพยากร" } },
      { day: 2, start: "11:00", end: "12:00", zone: "mind-body", spot: "Stardome", type: "wellness", title: { en: "Partner yoga", th: "โยคะคู่" } },
      { day: 2, start: "13:00", end: "15:00", zone: "earth-school", spot: "Nature's Classroom", type: "workshop", title: { en: "Building with earth and bamboo", th: "สร้างบ้านด้วยดินและไม้ไผ่" } },
      { day: 2, start: "13:30", end: "15:00", zone: "sharing-stage", type: "talk", title: { en: "An economy that leaves Krabi better off", th: "เศรษฐกิจที่ทำให้กระบี่ดีขึ้น" } },
      { day: 2, start: "14:00", end: "15:00", zone: "mind-body", spot: "Sound Cave", type: "wellness", title: { en: "Sound bath", th: "ซาวด์บาธ" } },
      { day: 2, start: "14:00", end: "17:00", zone: "mind-body", spot: "Machetti Wall", type: "wellness", title: { en: "Open climbing session", th: "ปีนผารอบบ่าย" } },
      { day: 2, start: "15:30", end: "16:30", zone: "conservation", type: "talk", title: { en: "Meet the people protecting our seagrass", th: "พบผู้ดูแลหญ้าทะเลของเรา" } },
      { day: 2, start: "16:30", end: "17:30", zone: "cave-stage", type: "music", title: { en: "Afternoon acoustic set", th: "ดนตรีอะคูสติกยามบ่าย" } },
      { day: 2, start: "18:00", end: "19:00", zone: "cave-stage", type: "music", title: { en: "Southern Thai dance and music", th: "การแสดงและดนตรีพื้นบ้านภาคใต้" } },
      { day: 2, start: "19:00", end: "20:30", zone: "earth-school", spot: "Film for Change", type: "film", title: { en: "Film for Change screening", th: "ฉายภาพยนตร์ Film for Change" } },
      { day: 2, start: "19:30", end: "20:30", zone: "cave-stage", type: "music", title: { en: "Evening live band", th: "วงดนตรีสดยามค่ำ" } },
      { day: 2, start: "20:45", end: "21:45", zone: "cave-stage", type: "music", title: { en: "Saturday night closing set", th: "การแสดงปิดคืนวันเสาร์" } },

      { day: 3, start: "08:30", end: "09:30", zone: "mind-body", spot: "Stardome", type: "wellness", title: { en: "Gentle morning yoga", th: "โยคะเบา ๆ ยามเช้า" } },
      { day: 3, start: "09:00", end: "10:00", zone: "mind-body", spot: "Sound Cave", type: "wellness", title: { en: "Breathwork", th: "ฝึกลมหายใจ" } },
      { day: 3, start: "09:00", end: "12:00", zone: "mind-body", spot: "Machetti Wall", type: "wellness", title: { en: "Rock climbing taster", th: "ทดลองปีนผา" } },
      { day: 3, start: "10:00", end: "12:00", zone: "earth-school", spot: "Learning Wheel", type: "workshop", title: { en: "Clay and pottery by hand", th: "ปั้นดินด้วยมือ" } },
      { day: 3, start: "10:30", end: "12:00", zone: "sharing-stage", type: "talk", title: { en: "Community tourism, grown at home", th: "การท่องเที่ยวโดยชุมชน" } },
      { day: 3, start: "13:00", end: "14:30", zone: "earth-school", spot: "Nature's Classroom", type: "workshop", title: { en: "Forest games for families", th: "เกมในป่าสำหรับครอบครัว" } },
      { day: 3, start: "13:30", end: "15:00", zone: "sharing-stage", type: "talk", title: { en: "What we take home: closing circle", th: "วงปิดท้าย เรานำอะไรกลับบ้าน" } },
      { day: 3, start: "14:00", end: "15:00", zone: "mind-body", spot: "Stardome", type: "wellness", title: { en: "Laughter yoga", th: "โยคะหัวเราะ" } },
      { day: 3, start: "15:00", end: "16:30", zone: "conservation", type: "tour", title: { en: "Community reforestation tour", th: "เยี่ยมชมพื้นที่ฟื้นฟูป่าชุมชน" }, note: { en: "Limited places.", th: "รับจำนวนจำกัด" } },
      { day: 3, start: "16:00", end: "17:00", zone: "mind-body", spot: "Sound Cave", type: "wellness", title: { en: "Closing sound journey", th: "ซาวด์เจอร์นีย์ปิดท้าย" } },
      { day: 3, start: "17:00", end: "18:00", zone: "cave-stage", type: "music", title: { en: "Community showcase", th: "การแสดงจากชุมชน" } },
      { day: 3, start: "18:30", end: "19:30", zone: "cave-stage", type: "music", title: { en: "Sunset live set", th: "ดนตรีสดยามพระอาทิตย์ตก" } },
      { day: 3, start: "20:00", end: "21:30", zone: "cave-stage", type: "music", title: { en: "Festival closing concert", th: "คอนเสิร์ตปิดเทศกาล" } }
    ]
  }
};
