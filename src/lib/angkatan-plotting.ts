// Auto-generated from Plottingan Magang Akt Niskala 26.xlsx by scripts/sync-angkatan-plotting.js
import type { Staff } from './db';

export interface AngkatanPlottingEntry {
  nim: string;
  name: string;
  division: string;
  isKoor: boolean;
  isKetuaPelaksana: boolean;
}

export const ANGKATAN_DIVISIONS = [
  "Ketua Pelaksana",
  "Sekretaris",
  "Bendahara Konsumsi",
  "Acara",
  "Talent",
  "LO-Humas",
  "Kreatif dan Logistik",
  "Fundraising",
  "Wardrobe",
  "Media"
] as const;

export const ANGKATAN_PLOTTING_BY_NIM: Record<string, AngkatanPlottingEntry> = {
  "21108062610031": {
    "nim": "21108062610031",
    "name": "Fairuz Zahwa Fathurochman",
    "division": "Ketua Pelaksana",
    "isKoor": false,
    "isKetuaPelaksana": true
  },
  "21108062610001": {
    "nim": "21108062610001",
    "name": "Adelia Meytha Pramesti",
    "division": "Sekretaris",
    "isKoor": true,
    "isKetuaPelaksana": false
  },
  "21108062610003": {
    "nim": "21108062610003",
    "name": "Adnan Faiz Taufiiqulfitroh",
    "division": "Sekretaris",
    "isKoor": false,
    "isKetuaPelaksana": false
  },
  "21108062610030": {
    "nim": "21108062610030",
    "name": "Ezra Filya Pasaribu",
    "division": "Sekretaris",
    "isKoor": false,
    "isKetuaPelaksana": false
  },
  "21108062610067": {
    "nim": "21108062610067",
    "name": "Moh. Khoirul Anam",
    "division": "Sekretaris",
    "isKoor": false,
    "isKetuaPelaksana": false
  },
  "21108062610104": {
    "nim": "21108062610104",
    "name": "Syiefka Kinanti Adhinda Pratista",
    "division": "Sekretaris",
    "isKoor": false,
    "isKetuaPelaksana": false
  },
  "21108062610086": {
    "nim": "21108062610086",
    "name": "Nova Eka Fadhilah",
    "division": "Bendahara Konsumsi",
    "isKoor": true,
    "isKetuaPelaksana": false
  },
  "21108062610010": {
    "nim": "21108062610010",
    "name": "Andin Zulfa Syawaluna",
    "division": "Bendahara Konsumsi",
    "isKoor": false,
    "isKetuaPelaksana": false
  },
  "21108062610032": {
    "nim": "21108062610032",
    "name": "Faiz Ayesha Ceyda Emira",
    "division": "Bendahara Konsumsi",
    "isKoor": false,
    "isKetuaPelaksana": false
  },
  "21108062610062": {
    "nim": "21108062610062",
    "name": "Lana Syawarel",
    "division": "Bendahara Konsumsi",
    "isKoor": false,
    "isKetuaPelaksana": false
  },
  "21108062610065": {
    "nim": "21108062610065",
    "name": "Maisaroh Dwi Khasanah",
    "division": "Bendahara Konsumsi",
    "isKoor": false,
    "isKetuaPelaksana": false
  },
  "21108062610070": {
    "nim": "21108062610070",
    "name": "Muhammad Fakhri Aryasatya",
    "division": "Bendahara Konsumsi",
    "isKoor": false,
    "isKetuaPelaksana": false
  },
  "21108062610043": {
    "nim": "21108062610043",
    "name": "Habibi Aldrich Putra Prabaswara",
    "division": "Acara",
    "isKoor": true,
    "isKetuaPelaksana": false
  },
  "21108062610004": {
    "nim": "21108062610004",
    "name": "Aisyah Umi Azzahra",
    "division": "Acara",
    "isKoor": false,
    "isKetuaPelaksana": false
  },
  "21108062610029": {
    "nim": "21108062610029",
    "name": "Dyah Vitaloka",
    "division": "Acara",
    "isKoor": false,
    "isKetuaPelaksana": false
  },
  "21108062610034": {
    "nim": "21108062610034",
    "name": "Faridatun Khasanah",
    "division": "Acara",
    "isKoor": false,
    "isKetuaPelaksana": false
  },
  "21108062610044": {
    "nim": "21108062610044",
    "name": "Hasna Althafunnisa Putri Setyawan",
    "division": "Acara",
    "isKoor": false,
    "isKetuaPelaksana": false
  },
  "21108062610057": {
    "nim": "21108062610057",
    "name": "Keyza Sani Maulida",
    "division": "Acara",
    "isKoor": false,
    "isKetuaPelaksana": false
  },
  "21108062610100": {
    "nim": "21108062610100",
    "name": "Shofi Azzahra Lubis",
    "division": "Acara",
    "isKoor": false,
    "isKetuaPelaksana": false
  },
  "21108062610095": {
    "nim": "21108062610095",
    "name": "Risvan Aqiila Rifainanto",
    "division": "Talent",
    "isKoor": true,
    "isKetuaPelaksana": false
  },
  "21108062610103": {
    "nim": "21108062610103",
    "name": "Syafura Lintang Az Zahra",
    "division": "Talent",
    "isKoor": false,
    "isKetuaPelaksana": false
  },
  "21108062610080": {
    "nim": "21108062610080",
    "name": "Nakeysha Zahira Childa",
    "division": "Talent",
    "isKoor": false,
    "isKetuaPelaksana": false
  },
  "21108062610017": {
    "nim": "21108062610017",
    "name": "Azzam Radithya Helmyatoti",
    "division": "Talent",
    "isKoor": false,
    "isKetuaPelaksana": false
  },
  "21108062610018": {
    "nim": "21108062610018",
    "name": "Bona Aron Sidauruk",
    "division": "Talent",
    "isKoor": false,
    "isKetuaPelaksana": false
  },
  "21108062610036": {
    "nim": "21108062610036",
    "name": "Fatihan Bilal Akhsana",
    "division": "Talent",
    "isKoor": false,
    "isKetuaPelaksana": false
  },
  "21108062610097": {
    "nim": "21108062610097",
    "name": "Sabila Nur Laily",
    "division": "Talent",
    "isKoor": false,
    "isKetuaPelaksana": false
  },
  "21108062610105": {
    "nim": "21108062610105",
    "name": "Tsakif Putra Pambayun",
    "division": "Talent",
    "isKoor": false,
    "isKetuaPelaksana": false
  },
  "21108062610007": {
    "nim": "21108062610007",
    "name": "Alvin Raditya Suryadi",
    "division": "Talent",
    "isKoor": false,
    "isKetuaPelaksana": false
  },
  "21108062610026": {
    "nim": "21108062610026",
    "name": "Deas Setiana Bakti",
    "division": "Talent",
    "isKoor": false,
    "isKetuaPelaksana": false
  },
  "21108062610050": {
    "nim": "21108062610050",
    "name": "Irkhas Safira",
    "division": "Talent",
    "isKoor": false,
    "isKetuaPelaksana": false
  },
  "21108062610074": {
    "nim": "21108062610074",
    "name": "Mustika Candra Dewi",
    "division": "Talent",
    "isKoor": false,
    "isKetuaPelaksana": false
  },
  "21108062610028": {
    "nim": "21108062610028",
    "name": "Dika Faturrohman",
    "division": "Talent",
    "isKoor": false,
    "isKetuaPelaksana": false
  },
  "21108062610014": {
    "nim": "21108062610014",
    "name": "Athifa Nuria Maghfiro",
    "division": "Talent",
    "isKoor": false,
    "isKetuaPelaksana": false
  },
  "21108062610090": {
    "nim": "21108062610090",
    "name": "Queene Ratnaduhita",
    "division": "Talent",
    "isKoor": false,
    "isKetuaPelaksana": false
  },
  "21108062610021": {
    "nim": "21108062610021",
    "name": "Cindwi Fidah Qutrratu’ain",
    "division": "Talent",
    "isKoor": false,
    "isKetuaPelaksana": false
  },
  "21108062610059": {
    "nim": "21108062610059",
    "name": "Khalila Faizakila",
    "division": "Talent",
    "isKoor": false,
    "isKetuaPelaksana": false
  },
  "21108062610037": {
    "nim": "21108062610037",
    "name": "Febi Atika Sari",
    "division": "Talent",
    "isKoor": false,
    "isKetuaPelaksana": false
  },
  "21108062610041": {
    "nim": "21108062610041",
    "name": "Ghaniya Qolbi Uswatun Hasanah",
    "division": "Talent",
    "isKoor": false,
    "isKetuaPelaksana": false
  },
  "21108062610011": {
    "nim": "21108062610011",
    "name": "Angelina Yonna Agni Prasetyo",
    "division": "Talent",
    "isKoor": false,
    "isKetuaPelaksana": false
  },
  "21108062610033": {
    "nim": "21108062610033",
    "name": "Farah Octavia",
    "division": "Talent",
    "isKoor": false,
    "isKetuaPelaksana": false
  },
  "21108062610061": {
    "nim": "21108062610061",
    "name": "Kirani Syavira Dewi",
    "division": "Talent",
    "isKoor": false,
    "isKetuaPelaksana": false
  },
  "21108062610068": {
    "nim": "21108062610068",
    "name": "Muhamad Radifattah Anggaraksa",
    "division": "Talent",
    "isKoor": false,
    "isKetuaPelaksana": false
  },
  "21108062610089": {
    "nim": "21108062610089",
    "name": "Prayudha Anaqhie",
    "division": "Talent",
    "isKoor": false,
    "isKetuaPelaksana": false
  },
  "21108062610008": {
    "nim": "21108062610008",
    "name": "Alvina Bintang Saharani",
    "division": "Talent",
    "isKoor": false,
    "isKetuaPelaksana": false
  },
  "21108062610020": {
    "nim": "21108062610020",
    "name": "Christopher Timothy",
    "division": "Talent",
    "isKoor": false,
    "isKetuaPelaksana": false
  },
  "21108062610066": {
    "nim": "21108062610066",
    "name": "Masayu Putri Gunaratna",
    "division": "Talent",
    "isKoor": false,
    "isKetuaPelaksana": false
  },
  "21108062610063": {
    "nim": "21108062610063",
    "name": "Lathifah Febriana Putri",
    "division": "Talent",
    "isKoor": false,
    "isKetuaPelaksana": false
  },
  "21108062610023": {
    "nim": "21108062610023",
    "name": "Damar Fadhal Athaya Putera",
    "division": "LO-Humas",
    "isKoor": true,
    "isKetuaPelaksana": false
  },
  "21108062610009": {
    "nim": "21108062610009",
    "name": "Amanda Satya Hapsari",
    "division": "LO-Humas",
    "isKoor": false,
    "isKetuaPelaksana": false
  },
  "21108062610012": {
    "nim": "21108062610012",
    "name": "Anisya Hanif Auliya",
    "division": "LO-Humas",
    "isKoor": false,
    "isKetuaPelaksana": false
  },
  "21108062610016": {
    "nim": "21108062610016",
    "name": "Aura Brilliancy Zizdha",
    "division": "LO-Humas",
    "isKoor": false,
    "isKetuaPelaksana": false
  },
  "21108062610035": {
    "nim": "21108062610035",
    "name": "Fathinatuz Zahra",
    "division": "LO-Humas",
    "isKoor": false,
    "isKetuaPelaksana": false
  },
  "21108062610040": {
    "nim": "21108062610040",
    "name": "Gayuh Prihatining Ratri",
    "division": "LO-Humas",
    "isKoor": false,
    "isKetuaPelaksana": false
  },
  "21108062610069": {
    "nim": "21108062610069",
    "name": "Muhammad Akhtar Bimo Satrio Siswadi",
    "division": "LO-Humas",
    "isKoor": false,
    "isKetuaPelaksana": false
  },
  "21108062610079": {
    "nim": "21108062610079",
    "name": "Najma Rayya Nabiila",
    "division": "LO-Humas",
    "isKoor": false,
    "isKetuaPelaksana": false
  },
  "21108062610087": {
    "nim": "21108062610087",
    "name": "Nur Shabrina Zalfa",
    "division": "LO-Humas",
    "isKoor": false,
    "isKetuaPelaksana": false
  },
  "21108062610106": {
    "nim": "21108062610106",
    "name": "Yasmina Mumtaza Chofsoh",
    "division": "LO-Humas",
    "isKoor": false,
    "isKetuaPelaksana": false
  },
  "21108062610019": {
    "nim": "21108062610019",
    "name": "Caraka Sakti Andaru",
    "division": "Kreatif dan Logistik",
    "isKoor": true,
    "isKetuaPelaksana": false
  },
  "21108062610013": {
    "nim": "21108062610013",
    "name": "Arlonnsy Reinzo Oriordan",
    "division": "Kreatif dan Logistik",
    "isKoor": false,
    "isKetuaPelaksana": false
  },
  "21108062610015": {
    "nim": "21108062610015",
    "name": "Aulin Praba Kinanti",
    "division": "Kreatif dan Logistik",
    "isKoor": false,
    "isKetuaPelaksana": false
  },
  "21108062610024": {
    "nim": "21108062610024",
    "name": "Daniel Farrel Chandra Widjaja",
    "division": "Kreatif dan Logistik",
    "isKoor": false,
    "isKetuaPelaksana": false
  },
  "21108062610048": {
    "nim": "21108062610048",
    "name": "Ilham Rizky Hidayat",
    "division": "Kreatif dan Logistik",
    "isKoor": false,
    "isKetuaPelaksana": false
  },
  "21108062610052": {
    "nim": "21108062610052",
    "name": "Jeish Salim",
    "division": "Kreatif dan Logistik",
    "isKoor": false,
    "isKetuaPelaksana": false
  },
  "21108062610054": {
    "nim": "21108062610054",
    "name": "Juliano Parulian Wijanarko",
    "division": "Kreatif dan Logistik",
    "isKoor": false,
    "isKetuaPelaksana": false
  },
  "21108062610071": {
    "nim": "21108062610071",
    "name": "Muhammad Fayyaz Ihtisham",
    "division": "Kreatif dan Logistik",
    "isKoor": false,
    "isKetuaPelaksana": false
  },
  "21108062610064": {
    "nim": "21108062610064",
    "name": "M. Fazil",
    "division": "Kreatif dan Logistik",
    "isKoor": false,
    "isKetuaPelaksana": false
  },
  "21108062610073": {
    "nim": "21108062610073",
    "name": "Muhammad Irfan Adiatma",
    "division": "Kreatif dan Logistik",
    "isKoor": false,
    "isKetuaPelaksana": false
  },
  "21108062610075": {
    "nim": "21108062610075",
    "name": "Nadine Alodia Bandini",
    "division": "Kreatif dan Logistik",
    "isKoor": false,
    "isKetuaPelaksana": false
  },
  "21108062610084": {
    "nim": "21108062610084",
    "name": "Nazwa Aulia Larasati",
    "division": "Kreatif dan Logistik",
    "isKoor": false,
    "isKetuaPelaksana": false
  },
  "21108062610094": {
    "nim": "21108062610094",
    "name": "Rifda Yuniastuti",
    "division": "Kreatif dan Logistik",
    "isKoor": false,
    "isKetuaPelaksana": false
  },
  "21108062610099": {
    "nim": "21108062610099",
    "name": "Setyaki Gita Nugraha",
    "division": "Kreatif dan Logistik",
    "isKoor": false,
    "isKetuaPelaksana": false
  },
  "21108062610108": {
    "nim": "21108062610108",
    "name": "Zaid Dian Prasetyo",
    "division": "Kreatif dan Logistik",
    "isKoor": false,
    "isKetuaPelaksana": false
  },
  "21108062610046": {
    "nim": "21108062610046",
    "name": "Hisyam Abdul Halim",
    "division": "Fundraising",
    "isKoor": true,
    "isKetuaPelaksana": false
  },
  "21108062610006": {
    "nim": "21108062610006",
    "name": "Alisia Hanna Hulaila",
    "division": "Fundraising",
    "isKoor": false,
    "isKetuaPelaksana": false
  },
  "21108062610025": {
    "nim": "21108062610025",
    "name": "Davina Intan Diva Puteri",
    "division": "Fundraising",
    "isKoor": false,
    "isKetuaPelaksana": false
  },
  "21108062610027": {
    "nim": "21108062610027",
    "name": "Dewi Cinta Azzahra",
    "division": "Fundraising",
    "isKoor": false,
    "isKetuaPelaksana": false
  },
  "21108062610047": {
    "nim": "21108062610047",
    "name": "Humaida Annafsul Muthmainnah",
    "division": "Fundraising",
    "isKoor": false,
    "isKetuaPelaksana": false
  },
  "21108062610049": {
    "nim": "21108062610049",
    "name": "Imroatul Husna Imtiyazati",
    "division": "Fundraising",
    "isKoor": false,
    "isKetuaPelaksana": false
  },
  "21108062610051": {
    "nim": "21108062610051",
    "name": "Jaya Nur Rohman",
    "division": "Fundraising",
    "isKoor": false,
    "isKetuaPelaksana": false
  },
  "21108062610058": {
    "nim": "21108062610058",
    "name": "Khaleeda Afnin Mumtazza",
    "division": "Fundraising",
    "isKoor": false,
    "isKetuaPelaksana": false
  },
  "21108062610072": {
    "nim": "21108062610072",
    "name": "Muhammad Ihsan Taufiqurrahman",
    "division": "Fundraising",
    "isKoor": false,
    "isKetuaPelaksana": false
  },
  "21108062610082": {
    "nim": "21108062610082",
    "name": "Naufal Syailendra Yanottama",
    "division": "Fundraising",
    "isKoor": false,
    "isKetuaPelaksana": false
  },
  "21108062610085": {
    "nim": "21108062610085",
    "name": "Niken Wanadyatama",
    "division": "Fundraising",
    "isKoor": false,
    "isKetuaPelaksana": false
  },
  "21108062610101": {
    "nim": "21108062610101",
    "name": "Shofia Nandina",
    "division": "Fundraising",
    "isKoor": false,
    "isKetuaPelaksana": false
  },
  "21108062610045": {
    "nim": "21108062610045",
    "name": "Hasna Fadhila Khairunnisa",
    "division": "Wardrobe",
    "isKoor": true,
    "isKetuaPelaksana": false
  },
  "21108062610002": {
    "nim": "21108062610002",
    "name": "Adinda Erlin Mafazi Rahma",
    "division": "Wardrobe",
    "isKoor": false,
    "isKetuaPelaksana": false
  },
  "21108062610022": {
    "nim": "21108062610022",
    "name": "Cyrilla Naifa Benita",
    "division": "Wardrobe",
    "isKoor": false,
    "isKetuaPelaksana": false
  },
  "21108062610038": {
    "nim": "21108062610038",
    "name": "Felicitas Wilsa Antoineta Gracia",
    "division": "Wardrobe",
    "isKoor": false,
    "isKetuaPelaksana": false
  },
  "21108062610053": {
    "nim": "21108062610053",
    "name": "Jihan Aprilia Setiawan",
    "division": "Wardrobe",
    "isKoor": false,
    "isKetuaPelaksana": false
  },
  "21108062610055": {
    "nim": "21108062610055",
    "name": "Keisha Dwian Kirani",
    "division": "Wardrobe",
    "isKoor": false,
    "isKetuaPelaksana": false
  },
  "21108062610056": {
    "nim": "21108062610056",
    "name": "Keisya Indriani Astuti",
    "division": "Wardrobe",
    "isKoor": false,
    "isKetuaPelaksana": false
  },
  "21108062610060": {
    "nim": "21108062610060",
    "name": "Khansa Puspitasari",
    "division": "Wardrobe",
    "isKoor": false,
    "isKetuaPelaksana": false
  },
  "21108062610077": {
    "nim": "21108062610077",
    "name": "Nailah Tsaqib Zhafirah",
    "division": "Wardrobe",
    "isKoor": false,
    "isKetuaPelaksana": false
  },
  "21108062610093": {
    "nim": "21108062610093",
    "name": "Rebecca Anabel Kurniawan",
    "division": "Wardrobe",
    "isKoor": false,
    "isKetuaPelaksana": false
  },
  "21108062610107": {
    "nim": "21108062610107",
    "name": "Zahran Nurfajry",
    "division": "Media",
    "isKoor": true,
    "isKetuaPelaksana": false
  },
  "21108062610042": {
    "nim": "21108062610042",
    "name": "Giovanny Daniel Lukas Ricarda",
    "division": "Media",
    "isKoor": false,
    "isKetuaPelaksana": false
  },
  "21108062610076": {
    "nim": "21108062610076",
    "name": "Nafa Erlinda Salsabila",
    "division": "Media",
    "isKoor": false,
    "isKetuaPelaksana": false
  },
  "21108062610088": {
    "nim": "21108062610088",
    "name": "Pandu Pandita Adiguna Wijaya",
    "division": "Media",
    "isKoor": false,
    "isKetuaPelaksana": false
  },
  "21108062610091": {
    "nim": "21108062610091",
    "name": "Raditya Octavian Pangestu",
    "division": "Media",
    "isKoor": false,
    "isKetuaPelaksana": false
  },
  "21108062610092": {
    "nim": "21108062610092",
    "name": "Rafie Hasbi Shidqy",
    "division": "Media",
    "isKoor": false,
    "isKetuaPelaksana": false
  },
  "21108062610096": {
    "nim": "21108062610096",
    "name": "Rr Lintangmas Pindho Prameswari",
    "division": "Media",
    "isKoor": false,
    "isKetuaPelaksana": false
  },
  "21108062610102": {
    "nim": "21108062610102",
    "name": "Silvia Stya Cahyani",
    "division": "Media",
    "isKoor": false,
    "isKetuaPelaksana": false
  },
  "21108062610109": {
    "nim": "21108062610109",
    "name": "Ziskind Elvaretta Fauziyah",
    "division": "Media",
    "isKoor": false,
    "isKetuaPelaksana": false
  }
};

export function getInternNim(staff: Pick<Staff, 'id' | 'jabatan'>): string | null {
  const m = staff.id.match(/\d{14}/) || staff.jabatan.match(/\d{14}/);
  return m ? m[0] : null;
}

export function getAngkatanInfo(
  staff: Pick<Staff, 'id' | 'jabatan' | 'role'>
): AngkatanPlottingEntry | null {
  if (staff.role !== 'intern') return null;
  const nim = getInternNim(staff);
  if (!nim) return null;
  return ANGKATAN_PLOTTING_BY_NIM[nim] || null;
}

export function canEvaluateInAngkatan(
  evaluator: Pick<Staff, 'id' | 'jabatan' | 'role'>,
  target: Pick<Staff, 'id' | 'jabatan' | 'role'>
): boolean {
  if (evaluator.role !== 'intern' || target.role !== 'intern') return false;
  if (evaluator.id === target.id) return false;

  const evalInfo = getAngkatanInfo(evaluator);
  const targetInfo = getAngkatanInfo(target);
  if (!evalInfo || !targetInfo) return false;

  // Ketua Pelaksana evaluates all interns and is evaluated by all interns
  if (evalInfo.isKetuaPelaksana || targetInfo.isKetuaPelaksana) return true;

  return evalInfo.division === targetInfo.division;
}
