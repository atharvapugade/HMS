import { Language } from '@/types';

export const TRANSLATIONS: Record<
  Language,
  {
    nav: {
      dashboard: string;
      patients: string;
      registerPatient: string;
      appointments: string;
      opdQueue: string;
      consultation: string;
      ipdBeds: string;
      billing: string;
      pharmacy: string;
      laboratory: string;
      staff: string;
      reports: string;
      settings: string;
    };
    dashboard: {
      title: string;
      subtitle: string;
      todaysOpd: string;
      newRegistrations: string;
      admittedPatients: string;
      bedOccupancy: string;
      todaysRevenue: string;
      pendingBills: string;
      opdTrend: string;
      revenueByDept: string;
      liveQueue: string;
      todaysAppointments: string;
      lowStockAlerts: string;
      quickActions: string;
      registerNewPatient: string;
      bookAppointment: string;
      createBill: string;
    };
  }
> = {
  en: {
    nav: {
      dashboard: 'Dashboard',
      patients: 'Patients',
      registerPatient: 'New Registration',
      appointments: 'Appointments',
      opdQueue: 'OPD Queue',
      consultation: 'Consultation',
      ipdBeds: 'IPD & Beds',
      billing: 'Billing',
      pharmacy: 'Pharmacy',
      laboratory: 'Laboratory',
      staff: 'Staff & Doctors',
      reports: 'Reports',
      settings: 'Settings',
    },
    dashboard: {
      title: 'Hospital Operations Overview',
      subtitle: 'Live summary of OPD, IPD, billing, and clinical activity',
      todaysOpd: "Today's OPD",
      newRegistrations: 'New Registrations',
      admittedPatients: 'Admitted Patients',
      bedOccupancy: 'Bed Occupancy',
      todaysRevenue: "Today's Revenue",
      pendingBills: 'Pending Bills',
      opdTrend: 'OPD Visits (Last 7 Days)',
      revenueByDept: 'Revenue by Department',
      liveQueue: 'Live OPD Queue',
      todaysAppointments: "Today's Appointments",
      lowStockAlerts: 'Low-Stock Medicine Alerts',
      quickActions: 'Quick Actions',
      registerNewPatient: 'Register Patient',
      bookAppointment: 'Book Appointment',
      createBill: 'Create Bill',
    },
  },
  hi: {
    nav: {
      dashboard: 'डैशबोर्ड',
      patients: 'मरीज़',
      registerPatient: 'नया पंजीकरण',
      appointments: 'अपॉइंटमेंट',
      opdQueue: 'ओपीडी कतार',
      consultation: 'परामर्श',
      ipdBeds: 'आईपीडी और बेड',
      billing: 'बिलिंग',
      pharmacy: 'फार्मेसी',
      laboratory: 'प्रयोगशाला',
      staff: 'स्टाफ और डॉक्टर',
      reports: 'रिपोर्ट्स',
      settings: 'सेटिंग्स',
    },
    dashboard: {
      title: 'अस्पताल संचालन अवलोकन',
      subtitle: 'ओपीडी, आईपीडी, बिलिंग और क्लिनिकल गतिविधि का लाइव सारांश',
      todaysOpd: 'आज की ओपीडी',
      newRegistrations: 'नए पंजीकरण',
      admittedPatients: 'भर्ती मरीज़',
      bedOccupancy: 'बेड उपयोग',
      todaysRevenue: 'आज की आय',
      pendingBills: 'बकाया बिल',
      opdTrend: 'ओपीडी विज़िट (पिछले 7 दिन)',
      revenueByDept: 'विभागवार आय',
      liveQueue: 'लाइव ओपीडी कतार',
      todaysAppointments: 'आज के अपॉइंटमेंट',
      lowStockAlerts: 'कम स्टॉक दवा अलर्ट',
      quickActions: 'त्वरित कार्य',
      registerNewPatient: 'नया मरीज़ जोड़ें',
      bookAppointment: 'अपॉइंटमेंट बुक करें',
      createBill: 'बिल बनाएं',
    },
  },
  mr: {
    nav: {
      dashboard: 'डॅशबोर्ड',
      patients: 'रुग्ण',
      registerPatient: 'नवीन नोंदणी',
      appointments: 'अपॉइंटमेंट्स',
      opdQueue: 'ओपीडी रांग',
      consultation: 'तपासणी',
      ipdBeds: 'आयपीडी आणि बेड',
      billing: 'बिलिंग',
      pharmacy: 'फार्मसी',
      laboratory: 'प्रयोगशाळा',
      staff: 'कर्मचारी आणि डॉक्टर',
      reports: 'अहवाल',
      settings: 'सेटिंग्ज',
    },
    dashboard: {
      title: 'रुग्णालय कामकाज आढावा',
      subtitle: 'ओपीडी, आयपीडी, बिलिंग आणि क्लिनिकल कामकाजाचा थेट आढावा',
      todaysOpd: 'आजची ओपीडी',
      newRegistrations: 'नवीन नोंदणी',
      admittedPatients: 'दाखल रुग्ण',
      bedOccupancy: 'बेड वापर',
      todaysRevenue: 'आजचे उत्पन्न',
      pendingBills: 'प्रलंबित बिले',
      opdTrend: 'ओपीडी भेटी (मागील 7 दिवस)',
      revenueByDept: 'विभागनिहाय उत्पन्न',
      liveQueue: 'थेट ओपीडी रांग',
      todaysAppointments: 'आजच्या अपॉइंटमेंट्स',
      lowStockAlerts: 'कमी स्टॉक औषध सूचना',
      quickActions: 'जलद कृती',
      registerNewPatient: 'रुग्ण नोंदणी करा',
      bookAppointment: 'अपॉइंटमेंट बुक करा',
      createBill: 'बिल तयार करा',
    },
  },
};
