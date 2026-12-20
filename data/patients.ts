import { BloodGroup, Gender, Patient, PaymentType } from '@/types';
import { getRelativeDateISO } from '@/lib/utils/format';

interface SeedPatient {
  name: string;
  age: number;
  gender: Gender;
  phone: string;
  bloodGroup: BloodGroup;
  address: string;
  city: string;
  emergencyContactName: string;
  emergencyContactPhone: string;
  paymentType: PaymentType;
  insuranceProvider?: string;
  abha?: boolean;
  regOffset: number;
}

const SEED_PATIENTS: SeedPatient[] = [
  { name: 'Aarav Deshpande', age: 34, gender: 'Male', phone: '+91 98221 10432', bloodGroup: 'B+', address: '12, Karve Nagar', city: 'Pune', emergencyContactName: 'Sneha Deshpande', emergencyContactPhone: '+91 98221 10433', paymentType: 'UPI', abha: true, regOffset: -180 },
  { name: 'Priyanka Joshi', age: 29, gender: 'Female', phone: '+91 97650 22198', bloodGroup: 'O+', address: 'B-204, Sinhagad Road', city: 'Pune', emergencyContactName: 'Milind Joshi', emergencyContactPhone: '+91 97650 22199', paymentType: 'Insurance', insuranceProvider: 'Star Health', abha: true, regOffset: -150 },
  { name: 'Rameshbhai Patel', age: 62, gender: 'Male', phone: '+91 98251 44510', bloodGroup: 'A+', address: '45, Satellite Road', city: 'Ahmedabad', emergencyContactName: 'Kiran Patel', emergencyContactPhone: '+91 98251 44511', paymentType: 'Ayushman Bharat', abha: true, regOffset: -140 },
  { name: 'Lakshmi Venkatesh', age: 48, gender: 'Female', phone: '+91 98401 77812', bloodGroup: 'AB+', address: '18, Indiranagar', city: 'Bengaluru', emergencyContactName: 'Suresh Venkatesh', emergencyContactPhone: '+91 98401 77813', paymentType: 'Card', abha: false, regOffset: -130 },
  { name: 'Vikram Singhania', age: 55, gender: 'Male', phone: '+91 98110 33219', bloodGroup: 'O+', address: '7, Koregaon Park', city: 'Pune', emergencyContactName: 'Meera Singhania', emergencyContactPhone: '+91 98110 33220', paymentType: 'TPA', insuranceProvider: 'Medi Assist', abha: true, regOffset: -120 },
  { name: 'Sunita Chavan', age: 41, gender: 'Female', phone: '+91 99224 55671', bloodGroup: 'B+', address: '302, Warje Malwadi', city: 'Pune', emergencyContactName: 'Santosh Chavan', emergencyContactPhone: '+91 99224 55672', paymentType: 'Cash', abha: false, regOffset: -115 },
  { name: 'Mohammed Irfan Shaikh', age: 37, gender: 'Male', phone: '+91 98230 88901', bloodGroup: 'A+', address: '14, Kondhwa Khurd', city: 'Pune', emergencyContactName: 'Farida Shaikh', emergencyContactPhone: '+91 98230 88902', paymentType: 'UPI', abha: true, regOffset: -110 },
  { name: 'Kavita Bhosale', age: 26, gender: 'Female', phone: '+91 97661 11223', bloodGroup: 'O-', address: '88, Shivajinagar', city: 'Pune', emergencyContactName: 'Prakash Bhosale', emergencyContactPhone: '+91 97661 11224', paymentType: 'Cash', abha: false, regOffset: -105 },
  { name: 'Harishankar Sharma', age: 68, gender: 'Male', phone: '+91 98102 66432', bloodGroup: 'B-', address: '22, Aundh', city: 'Pune', emergencyContactName: 'Ritu Sharma', emergencyContactPhone: '+91 98102 66433', paymentType: 'Insurance', insuranceProvider: 'HDFC ERGO', abha: true, regOffset: -100 },
  { name: 'Anjali Gokhale', age: 31, gender: 'Female', phone: '+91 98501 77654', bloodGroup: 'A+', address: '501, Kothrud', city: 'Pune', emergencyContactName: 'Nikhil Gokhale', emergencyContactPhone: '+91 98501 77655', paymentType: 'UPI', abha: true, regOffset: -95 },
  { name: 'Suresh Menon', age: 52, gender: 'Male', phone: '+91 98470 55441', bloodGroup: 'O+', address: '19, Baner Road', city: 'Pune', emergencyContactName: 'Deepa Menon', emergencyContactPhone: '+91 98470 55442', paymentType: 'Card', abha: true, regOffset: -90 },
  { name: 'Neha Agarwal', age: 24, gender: 'Female', phone: '+91 98290 11987', bloodGroup: 'AB+', address: '34, Viman Nagar', city: 'Pune', emergencyContactName: 'Rajeev Agarwal', emergencyContactPhone: '+91 98290 11988', paymentType: 'UPI', abha: false, regOffset: -85 },
  { name: 'Prashant Shinde', age: 45, gender: 'Male', phone: '+91 98902 34567', bloodGroup: 'B+', address: '9, Hadapsar', city: 'Pune', emergencyContactName: 'Manisha Shinde', emergencyContactPhone: '+91 98902 34568', paymentType: 'Ayushman Bharat', abha: true, regOffset: -80 },
  { name: 'Meenal Desai', age: 39, gender: 'Female', phone: '+91 98240 65432', bloodGroup: 'A-', address: '104, Alkapuri', city: 'Vadodara', emergencyContactName: 'Kunal Desai', emergencyContactPhone: '+91 98240 65433', paymentType: 'Insurance', insuranceProvider: 'ICICI Lombard', abha: true, regOffset: -76 },
  { name: 'Karthik Subramanian', age: 33, gender: 'Male', phone: '+91 98410 90876', bloodGroup: 'O+', address: '402, Wakad', city: 'Pune', emergencyContactName: 'Divya Karthik', emergencyContactPhone: '+91 98410 90877', paymentType: 'Card', abha: true, regOffset: -72 },
  { name: 'Vaishali Pawar', age: 58, gender: 'Female', phone: '+91 99210 43210', bloodGroup: 'B+', address: '71, Pimpri', city: 'Pune', emergencyContactName: 'Ajit Pawar', emergencyContactPhone: '+91 99210 43211', paymentType: 'Cash', abha: false, regOffset: -68 },
  { name: 'Deepak Verma', age: 49, gender: 'Male', phone: '+91 98180 56789', bloodGroup: 'A+', address: '15, Magarpatta', city: 'Pune', emergencyContactName: 'Pooja Verma', emergencyContactPhone: '+91 98180 56790', paymentType: 'TPA', insuranceProvider: 'Paramount TPA', abha: true, regOffset: -64 },
  { name: 'Shraddha Kulkarni', age: 27, gender: 'Female', phone: '+91 98223 99001', bloodGroup: 'O+', address: '205, Deccan Gymkhana', city: 'Pune', emergencyContactName: 'Abhay Kulkarni', emergencyContactPhone: '+91 98223 99002', paymentType: 'UPI', abha: true, regOffset: -60 },
  { name: 'Rohan Mehta', age: 11, gender: 'Male', phone: '+91 98252 33445', bloodGroup: 'B+', address: '11, Bavdhan', city: 'Pune', emergencyContactName: 'Jigar Mehta', emergencyContactPhone: '+91 98252 33445', paymentType: 'Insurance', insuranceProvider: 'Bajaj Allianz', abha: false, regOffset: -58 },
  { name: 'Ananya Chatterjee', age: 36, gender: 'Female', phone: '+91 98301 22334', bloodGroup: 'AB-', address: '308, Kharadi', city: 'Pune', emergencyContactName: 'Subrata Chatterjee', emergencyContactPhone: '+91 98301 22335', paymentType: 'Card', abha: true, regOffset: -55 },
  { name: 'Ganesh Jadhav', age: 64, gender: 'Male', phone: '+91 98905 66778', bloodGroup: 'O+', address: '55, Katraj', city: 'Pune', emergencyContactName: 'Sunanda Jadhav', emergencyContactPhone: '+91 98905 66779', paymentType: 'Ayushman Bharat', abha: true, regOffset: -52 },
  { name: 'Nandita Reddy', age: 42, gender: 'Female', phone: '+91 98490 77889', bloodGroup: 'A+', address: '601, Hinjewadi', city: 'Pune', emergencyContactName: 'Srinivas Reddy', emergencyContactPhone: '+91 98490 77890', paymentType: 'UPI', abha: true, regOffset: -50 },
  { name: 'Arjun Malhotra', age: 28, gender: 'Male', phone: '+91 98114 55667', bloodGroup: 'B+', address: '19, Camp', city: 'Pune', emergencyContactName: 'Rakesh Malhotra', emergencyContactPhone: '+91 98114 55668', paymentType: 'UPI', abha: false, regOffset: -48 },
  { name: 'Bhavna Shah', age: 53, gender: 'Female', phone: '+91 98254 88990', bloodGroup: 'O+', address: '44, Navrangpura', city: 'Ahmedabad', emergencyContactName: 'Paresh Shah', emergencyContactPhone: '+91 98254 88991', paymentType: 'Insurance', insuranceProvider: 'New India Assurance', abha: true, regOffset: -45 },
  { name: 'Siddharth Nair', age: 8, gender: 'Male', phone: '+91 98460 11229', bloodGroup: 'A+', address: '23, Pashan', city: 'Pune', emergencyContactName: 'Rajesh Nair', emergencyContactPhone: '+91 98460 11229', paymentType: 'Card', abha: false, regOffset: -43 },
  { name: 'Manjusha More', age: 47, gender: 'Female', phone: '+91 97655 44332', bloodGroup: 'B+', address: '16, Dhankawadi', city: 'Pune', emergencyContactName: 'Dilip More', emergencyContactPhone: '+91 97655 44333', paymentType: 'Cash', abha: false, regOffset: -40 },
  { name: 'Vivek Tiwari', age: 38, gender: 'Male', phone: '+91 98260 77665', bloodGroup: 'O-', address: '102, Pimple Saudagar', city: 'Pune', emergencyContactName: 'Ankita Tiwari', emergencyContactPhone: '+91 98260 77666', paymentType: 'UPI', abha: true, regOffset: -38 },
  { name: 'Pallavi Sawant', age: 32, gender: 'Female', phone: '+91 98201 99881', bloodGroup: 'A+', address: '27, Sadashiv Peth', city: 'Pune', emergencyContactName: 'Amol Sawant', emergencyContactPhone: '+91 98201 99882', paymentType: 'Insurance', insuranceProvider: 'Star Health', abha: true, regOffset: -35 },
  { name: 'Nitin Bansal', age: 51, gender: 'Male', phone: '+91 98109 33221', bloodGroup: 'AB+', address: '8, Model Colony', city: 'Pune', emergencyContactName: 'Seema Bansal', emergencyContactPhone: '+91 98109 33222', paymentType: 'Card', abha: true, regOffset: -33 },
  { name: 'Revati Iyer', age: 66, gender: 'Female', phone: '+91 98405 66554', bloodGroup: 'O+', address: '14, Prabhat Road', city: 'Pune', emergencyContactName: 'Gopal Iyer', emergencyContactPhone: '+91 98405 66555', paymentType: 'TPA', insuranceProvider: 'FHPL TPA', abha: true, regOffset: -30 },
  { name: 'Omkar Gaikwad', age: 23, gender: 'Male', phone: '+91 99230 12121', bloodGroup: 'B+', address: '31, Yerwada', city: 'Pune', emergencyContactName: 'Suresh Gaikwad', emergencyContactPhone: '+91 99230 12122', paymentType: 'Cash', abha: false, regOffset: -28 },
  { name: 'Kalyani Rao', age: 35, gender: 'Female', phone: '+91 98480 45454', bloodGroup: 'A+', address: '503, Sus Road', city: 'Pune', emergencyContactName: 'Praveen Rao', emergencyContactPhone: '+91 98480 45455', paymentType: 'UPI', abha: true, regOffset: -26 },
  { name: 'Harshvardhan Jadeja', age: 44, gender: 'Male', phone: '+91 98256 78787', bloodGroup: 'O+', address: '9, Race Course', city: 'Rajkot', emergencyContactName: 'Bhumi Jadeja', emergencyContactPhone: '+91 98256 78788', paymentType: 'Insurance', insuranceProvider: 'Niva Bupa', abha: true, regOffset: -24 },
  { name: 'Snehal Kale', age: 29, gender: 'Female', phone: '+91 98509 23232', bloodGroup: 'B-', address: '42, Parvati', city: 'Pune', emergencyContactName: 'Mandar Kale', emergencyContactPhone: '+91 98509 23233', paymentType: 'UPI', abha: true, regOffset: -22 },
  { name: 'Sandeep Kapoor', age: 57, gender: 'Male', phone: '+91 98118 67676', bloodGroup: 'A+', address: '17, Boat Club Road', city: 'Pune', emergencyContactName: 'Nisha Kapoor', emergencyContactPhone: '+91 98118 67677', paymentType: 'Card', abha: true, regOffset: -20 },
  { name: 'Aishwarya Nimbalkar', age: 22, gender: 'Female', phone: '+91 97659 89898', bloodGroup: 'O+', address: '6, Bibwewadi', city: 'Pune', emergencyContactName: 'Vijay Nimbalkar', emergencyContactPhone: '+91 97659 89899', paymentType: 'Cash', abha: false, regOffset: -18 },
  { name: 'Tushar Gokhale', age: 40, gender: 'Male', phone: '+91 98229 34343', bloodGroup: 'B+', address: '101, Erandwane', city: 'Pune', emergencyContactName: 'Gauri Gokhale', emergencyContactPhone: '+91 98229 34344', paymentType: 'UPI', abha: true, regOffset: -16 },
  { name: 'Farhan Qureshi', age: 31, gender: 'Male', phone: '+91 98234 56565', bloodGroup: 'AB+', address: '28, M.G. Road', city: 'Pune', emergencyContactName: 'Zoya Qureshi', emergencyContactPhone: '+91 98234 56566', paymentType: 'Cash', abha: false, regOffset: -15 },
  { name: 'Padmavati Pillai', age: 71, gender: 'Female', phone: '+91 98471 90909', bloodGroup: 'O+', address: '12, Wanowrie', city: 'Pune', emergencyContactName: 'Unni Pillai', emergencyContactPhone: '+91 98471 90910', paymentType: 'Ayushman Bharat', abha: true, regOffset: -14 },
  { name: 'chirag Parekh', age: 36, gender: 'Male', phone: '+91 98204 12398', bloodGroup: 'A-', address: '405, Balewadi', city: 'Pune', emergencyContactName: 'Hetvi Parekh', emergencyContactPhone: '+91 98204 12399', paymentType: 'Insurance', insuranceProvider: 'HDFC ERGO', abha: true, regOffset: -12 },
  { name: 'Rutuja Mane', age: 25, gender: 'Female', phone: '+91 99228 76543', bloodGroup: 'B+', address: '18, Narhe', city: 'Pune', emergencyContactName: 'Balasaheb Mane', emergencyContactPhone: '+91 99228 76544', paymentType: 'UPI', abha: false, regOffset: -11 },
  { name: 'Ashok Saxena', age: 60, gender: 'Male', phone: '+91 98104 87654', bloodGroup: 'O+', address: '33, Senapati Bapat Road', city: 'Pune', emergencyContactName: 'Kavita Saxena', emergencyContactPhone: '+91 98104 87655', paymentType: 'TPA', insuranceProvider: 'MDIndia TPA', abha: true, regOffset: -10 },
  { name: 'Maitreyi Gokarn', age: 6, gender: 'Female', phone: '+91 98455 32145', bloodGroup: 'A+', address: '21, Law College Road', city: 'Pune', emergencyContactName: 'Shriram Gokarn', emergencyContactPhone: '+91 98455 32145', paymentType: 'Card', abha: false, regOffset: -9 },
  { name: 'Yashwant Raut', age: 54, gender: 'Male', phone: '+91 98908 65412', bloodGroup: 'B+', address: '49, Chinchwad', city: 'Pune', emergencyContactName: 'Lata Raut', emergencyContactPhone: '+91 98908 65413', paymentType: 'Ayushman Bharat', abha: true, regOffset: -8 },
  { name: 'Swati Sengupta', age: 43, gender: 'Female', phone: '+91 98309 44112', bloodGroup: 'O-', address: '702, Wakad', city: 'Pune', emergencyContactName: 'Anirban Sengupta', emergencyContactPhone: '+91 98309 44113', paymentType: 'Insurance', insuranceProvider: 'ICICI Lombard', abha: true, regOffset: -7 },
  { name: 'Karanveer Gill', age: 30, gender: 'Male', phone: '+91 98140 55223', bloodGroup: 'AB+', address: '15, Viman Nagar', city: 'Pune', emergencyContactName: 'Simran Gill', emergencyContactPhone: '+91 98140 55224', paymentType: 'UPI', abha: true, regOffset: -6 },
  { name: 'Vasudha Bhat', age: 59, gender: 'Female', phone: '+91 98452 66334', bloodGroup: 'A+', address: '202, Bhandarkar Road', city: 'Pune', emergencyContactName: 'Nagesh Bhat', emergencyContactPhone: '+91 98452 66335', paymentType: 'Card', abha: true, regOffset: -5 },
  { name: 'Pratik Modak', age: 28, gender: 'Male', phone: '+91 98227 77445', bloodGroup: 'O+', address: '11, Tilak Road', city: 'Pune', emergencyContactName: 'Sunil Modak', emergencyContactPhone: '+91 98227 77446', paymentType: 'UPI', abha: false, regOffset: -5 },
  { name: 'Nirmala Devi', age: 65, gender: 'Female', phone: '+91 98185 88556', bloodGroup: 'B+', address: '4, Ambegaon', city: 'Pune', emergencyContactName: 'Manoj Kumar', emergencyContactPhone: '+91 98185 88557', paymentType: 'Ayushman Bharat', abha: true, regOffset: -4 },
  { name: 'Gaurav Trivedi', age: 35, gender: 'Male', phone: '+91 98258 99667', bloodGroup: 'A+', address: '305, Baner', city: 'Pune', emergencyContactName: 'Shilpa Trivedi', emergencyContactPhone: '+91 98258 99668', paymentType: 'Insurance', insuranceProvider: 'Star Health', abha: true, regOffset: -4 },
  { name: 'tanvi Khedkar', age: 19, gender: 'Female', phone: '+91 97652 10203', bloodGroup: 'O+', address: '62, Paud Road', city: 'Pune', emergencyContactName: 'Sharad Khedkar', emergencyContactPhone: '+91 97652 10204', paymentType: 'Cash', abha: false, regOffset: -3 },
  { name: 'Rajendra Prasad', age: 61, gender: 'Male', phone: '+91 98107 20304', bloodGroup: 'B-', address: '19, Shivaji Nagar', city: 'Pune', emergencyContactName: 'Asha Prasad', emergencyContactPhone: '+91 98107 20305', paymentType: 'TPA', insuranceProvider: 'Medi Assist', abha: true, regOffset: -3 },
  { name: 'Shobha Hegde', age: 46, gender: 'Female', phone: '+91 98459 30405', bloodGroup: 'A+', address: '108, Aundh', city: 'Pune', emergencyContactName: 'Raghavendra Hegde', emergencyContactPhone: '+91 98459 30406', paymentType: 'Card', abha: true, regOffset: -2 },
  { name: 'Aditya Kulkarni', age: 4, gender: 'Male', phone: '+91 98226 40506', bloodGroup: 'O+', address: '301, Kothrud', city: 'Pune', emergencyContactName: 'Swapnil Kulkarni', emergencyContactPhone: '+91 98226 40506', paymentType: 'UPI', abha: false, regOffset: -2 },
  { name: 'Roshni Merchant', age: 33, gender: 'Female', phone: '+91 98207 50607', bloodGroup: 'AB+', address: '22, Koregaon Park', city: 'Pune', emergencyContactName: 'Zubin Merchant', emergencyContactPhone: '+91 98207 50608', paymentType: 'Card', abha: true, regOffset: -1 },
  { name: 'Maheshwari Kamble', age: 50, gender: 'Female', phone: '+91 99221 60708', bloodGroup: 'B+', address: '17, Hadapsar', city: 'Pune', emergencyContactName: 'Vilas Kamble', emergencyContactPhone: '+91 99221 60709', paymentType: 'Ayushman Bharat', abha: true, regOffset: -1 },
  { name: 'Devendra Chawla', age: 41, gender: 'Male', phone: '+91 98115 70809', bloodGroup: 'O+', address: '9, Pashan', city: 'Pune', emergencyContactName: 'Ritu Chawla', emergencyContactPhone: '+91 98115 70810', paymentType: 'UPI', abha: true, regOffset: 0 },
  { name: 'Pallavi Deshmukh', age: 27, gender: 'Female', phone: '+91 98504 80910', bloodGroup: 'A+', address: '404, Karve Nagar', city: 'Pune', emergencyContactName: 'Sagar Deshmukh', emergencyContactPhone: '+91 98504 80911', paymentType: 'Insurance', insuranceProvider: 'Bajaj Allianz', abha: true, regOffset: 0 },
  { name: 'Samarth Bhide', age: 15, gender: 'Male', phone: '+91 98224 91011', bloodGroup: 'B+', address: '8, Narayan Peth', city: 'Pune', emergencyContactName: 'Makarand Bhide', emergencyContactPhone: '+91 98224 91011', paymentType: 'Cash', abha: false, regOffset: 0 },
  { name: 'Zainab Contractor', age: 38, gender: 'Female', phone: '+91 98259 11213', bloodGroup: 'O+', address: '12, Camp', city: 'Pune', emergencyContactName: 'Tariq Contractor', emergencyContactPhone: '+91 98259 11214', paymentType: 'UPI', abha: true, regOffset: 0 },
];

export const INITIAL_PATIENTS: Patient[] = SEED_PATIENTS.map((p, idx) => {
  const num = idx + 1;
  const formattedName = p.name.charAt(0).toUpperCase() + p.name.slice(1);
  const aadhaarLast4 = String(1200 + num * 17).slice(-4);
  const abhaPart1 = String(14 + (num % 80)).padStart(2, '0');
  const abhaPart2 = String(2100 + num * 31).slice(-4);
  const abhaPart3 = String(4500 + num * 19).slice(-4);
  const abhaPart4 = String(7100 + num * 23).slice(-4);

  return {
    id: `pat-${num}`,
    uhid: `SSMH-2026-${String(num).padStart(4, '0')}`,
    name: formattedName,
    age: p.age,
    gender: p.gender,
    phone: p.phone,
    abhaId: p.abha ? `${abhaPart1}-${abhaPart2}-${abhaPart3}-${abhaPart4}` : undefined,
    maskedAadhaar: `XXXX XXXX ${aadhaarLast4}`,
    bloodGroup: p.bloodGroup,
    address: p.address,
    city: p.city,
    emergencyContactName: p.emergencyContactName,
    emergencyContactPhone: p.emergencyContactPhone,
    paymentType: p.paymentType,
    insuranceProvider: p.insuranceProvider,
    registeredAt: getRelativeDateISO(p.regOffset),
    lastVisitAt: getRelativeDateISO(Math.min(0, p.regOffset + (num % 5))),
  };
});
