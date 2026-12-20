import { Medicine, MedicineUnit } from '@/types';
import { getRelativeDateISO } from '@/lib/utils/format';

interface SeedMed {
  name: string;
  generic: string;
  category: string;
  mfg: string;
  price: number;
  unit: MedicineUnit;
  gst: number;
}

const CORE_MEDS: SeedMed[] = [
  { name: 'Dolo 650 Tablet', generic: 'Paracetamol 650mg', category: 'Analgesic & Antipyretic', mfg: 'Micro Labs', price: 32, unit: 'Strip', gst: 12 },
  { name: 'Augmentin 625 Duo Tablet', generic: 'Amoxycillin 500mg + Clavulanic Acid 125mg', category: 'Antibiotic', mfg: 'GSK', price: 205, unit: 'Strip', gst: 12 },
  { name: 'Pan-D Capsule', generic: 'Pantoprazole 40mg + Domperidone 30mg', category: 'Gastrointestinal', mfg: 'Alkem', price: 199, unit: 'Strip', gst: 12 },
  { name: 'Telma 40 Tablet', generic: 'Telmisartan 40mg', category: 'Cardiovascular', mfg: 'Glenmark', price: 185, unit: 'Strip', gst: 12 },
  { name: 'Azithral 500 Tablet', generic: 'Azithromycin 500mg', category: 'Antibiotic', mfg: 'Alembic', price: 118, unit: 'Strip', gst: 12 },
  { name: 'Glycomet-GP 1 Tablet', generic: 'Glimepiride 1mg + Metformin 500mg', category: 'Antidiabetic', mfg: 'USV', price: 145, unit: 'Strip', gst: 12 },
  { name: 'Allegra 120 Tablet', generic: 'Fexofenadine 120mg', category: 'Antihistamine', mfg: 'Sanofi', price: 215, unit: 'Strip', gst: 12 },
  { name: 'Shelcal 500 Tablet', generic: 'Calcium 500mg + Vitamin D3', category: 'Supplement', mfg: 'Torrent', price: 138, unit: 'Strip', gst: 12 },
  { name: 'Combiflam Tablet', generic: 'Ibuprofen 400mg + Paracetamol 325mg', category: 'Analgesic', mfg: 'Sanofi', price: 46, unit: 'Strip', gst: 12 },
  { name: 'Montair LC Tablet', generic: 'Montelukast 10mg + Levocetirizine 5mg', category: 'Respiratory', mfg: 'Cipla', price: 224, unit: 'Strip', gst: 12 },
  { name: 'Ecosprin 75 Tablet', generic: 'Aspirin 75mg', category: 'Cardiovascular', mfg: 'USV', price: 12, unit: 'Strip', gst: 12 },
  { name: 'Atorva 20 Tablet', generic: 'Atorvastatin 20mg', category: 'Cardiovascular', mfg: 'Zydus', price: 142, unit: 'Strip', gst: 12 },
  { name: 'Crocin Advance 500', generic: 'Paracetamol 500mg', category: 'Analgesic & Antipyretic', mfg: 'GSK', price: 21, unit: 'Strip', gst: 12 },
  { name: 'Rantac 150 Tablet', generic: 'Ranitidine 150mg', category: 'Gastrointestinal', mfg: 'JB Chemicals', price: 28, unit: 'Strip', gst: 12 },
  { name: 'Cifran 500 Tablet', generic: 'Ciprofloxacin 500mg', category: 'Antibiotic', mfg: 'Sun Pharma', price: 54, unit: 'Strip', gst: 12 },
  { name: 'Taxim-O 200 Tablet', generic: 'Cefixime 200mg', category: 'Antibiotic', mfg: 'Alkem', price: 108, unit: 'Strip', gst: 12 },
  { name: 'Ascoril LS Syrup 100ml', generic: 'Levosalbutamol + Ambroxol + Guaifenesin', category: 'Respiratory', mfg: 'Glenmark', price: 118, unit: 'Bottle', gst: 12 },
  { name: 'Benadryl Cough Formula 150ml', generic: 'Diphenhydramine + Ammonium Chloride', category: 'Respiratory', mfg: 'J&J', price: 135, unit: 'Bottle', gst: 12 },
  { name: 'Betadine 10% Ointment 20g', generic: 'Povidone Iodine 10%', category: 'Antiseptic', mfg: 'Win-Medicare', price: 95, unit: 'Tube', gst: 12 },
  { name: 'Volini Gel 75g', generic: 'Diclofenac Diethylamine', category: 'Pain Relief', mfg: 'Sun Pharma', price: 245, unit: 'Tube', gst: 12 },
  { name: 'Otrivin Paediatric Nasal Drops', generic: 'Xylometazoline 0.05%', category: 'ENT', mfg: 'GSK', price: 78, unit: 'Bottle', gst: 12 },
  { name: 'Moxikind-CV 625 Tablet', generic: 'Amoxycillin + Clavulanic Acid', category: 'Antibiotic', mfg: 'Mankind', price: 182, unit: 'Strip', gst: 12 },
  { name: 'Amlokind-AT Tablet', generic: 'Amlodipine 5mg + Atenolol 50mg', category: 'Cardiovascular', mfg: 'Mankind', price: 48, unit: 'Strip', gst: 12 },
  { name: 'Thyronorm 50mcg Tablet', generic: 'Levothyroxine 50mcg', category: 'Endocrine', mfg: 'Abbott', price: 165, unit: 'Bottle', gst: 12 },
  { name: 'Neurobion Forte Tablet', generic: 'Vitamin B Complex + B12', category: 'Supplement', mfg: 'P&G Health', price: 42, unit: 'Strip', gst: 12 },
  { name: 'Ondem 4mg Tablet', generic: 'Ondansetron 4mg', category: 'Gastrointestinal', mfg: 'Alkem', price: 52, unit: 'Strip', gst: 12 },
  { name: 'Zerodol-SP Tablet', generic: 'Aceclofenac + Paracetamol + Serratiopeptidase', category: 'Analgesic', mfg: 'Ipca', price: 126, unit: 'Strip', gst: 12 },
  { name: 'Dexona Injection 2ml', generic: 'Dexamethasone 4mg/ml', category: 'Steroid', mfg: 'Zydus', price: 18, unit: 'Vial', gst: 12 },
  { name: 'Monocef 1g Injection', generic: 'Ceftriaxone 1g', category: 'Antibiotic', mfg: 'Aristo', price: 68, unit: 'Vial', gst: 12 },
  { name: 'Normal Saline 500ml IV', generic: 'Sodium Chloride 0.9%', category: 'IV Fluids', mfg: 'Otsuka', price: 45, unit: 'Bottle', gst: 5 },
];

const VARIANTS = [
  { suffix: '', mult: 1 },
  { suffix: ' Forte', mult: 1.25 },
  { suffix: ' SR', mult: 1.15 },
  { suffix: ' Plus', mult: 1.1 },
];

export const INITIAL_MEDICINES: Medicine[] = Array.from({ length: 120 }, (_, idx) => {
  const base = CORE_MEDS[idx % CORE_MEDS.length];
  const variant = VARIANTS[Math.floor(idx / CORE_MEDS.length) % VARIANTS.length];
  const num = idx + 1;

  const isLowStock = idx % 11 === 2; // ~11 low stock medicines
  const isExpiringSoon = idx % 16 === 5; // ~8 expiring within 45 days

  const reorderLevel = 25 + (idx % 3) * 15;
  const stock = isLowStock ? 4 + (idx % 12) : 45 + (idx * 7) % 180;

  const expiryOffset = isExpiringSoon ? 18 + (idx % 25) : 140 + ((idx * 23) % 450);

  const displayName =
    variant.suffix && !base.name.includes(variant.suffix.trim())
      ? `${base.name.replace(' Tablet', '').replace(' Capsule', '')}${variant.suffix}`
      : base.name;

  return {
    id: `med-${num}`,
    name: idx < CORE_MEDS.length ? base.name : `${displayName} (${num})`,
    genericName: base.generic,
    category: base.category,
    manufacturer: base.mfg,
    batchNumber: `B${26}${String.fromCharCode(65 + (idx % 26))}${String(100 + num)}`,
    expiryDate: getRelativeDateISO(expiryOffset),
    stock,
    reorderLevel,
    unitPrice: Math.round(base.price * variant.mult),
    gstPercent: base.gst,
    unit: base.unit,
  };
});
