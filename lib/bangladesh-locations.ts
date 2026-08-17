// Bangladesh administrative divisions, districts, and thanas (upazilas/police stations)
// Structured data for dependent dropdowns. Source: official administrative divisions.

export type Division = {
  name: string;
  bn: string;
  districts: District[];
};

export type District = {
  name: string;
  bn: string;
  thanas: string[];
};

export const bangladeshLocations: Division[] = [
  {
    name: 'Dhaka',
    bn: 'ঢাকা',
    districts: [
      {
        name: 'Dhaka',
        bn: 'ঢাকা',
        thanas: ['Dhamrai', 'Dohar', 'Keraniganj', 'Nawabganj', 'Savar', 'Badda', 'Banani', 'Cantonment', 'Dakshinkhan', 'Demra', 'Gulshan', 'Jatrabari', 'Khilgaon', 'Mirpur', 'Mohammadpur', 'Motijheel', 'New Market', 'Pallabi', 'Ramna', 'Rampura', 'Shah Ali', 'Shahbagh', 'Sher-e-Bangla Nagar', 'Sutrapur', 'Tejgaon', 'Turag', 'Uttara', 'Wari'],
      },
      {
        name: 'Faridpur',
        bn: 'ফরিদপুর',
        thanas: ['Alfadanga', 'Bhanga', 'Boalmari', 'Charbhadrasan', 'Faridpur Sadar', 'Madhukhali', 'Nagarkanda', 'Sadarpur', 'Saltha', 'Tepa'],
      },
      {
        name: 'Gazipur',
        bn: 'গাজীপুর',
        thanas: ['Gazipur Sadar', 'Kaliakair', 'Kaliganj', 'Kapasia', 'Sreepur', 'Dhamrai'],
      },
      {
        name: 'Gopalganj',
        bn: 'গোপালগঞ্জ',
        thanas: ['Gopalganj Sadar', 'Kashiani', 'Kotalipara', 'Muksudpur', 'Tungipara'],
      },
      {
        name: 'Kishoreganj',
        bn: 'কিশোরগঞ্জ',
        thanas: ['Austagram', 'Bajitpur', 'Bhairab', 'Hossainpur', 'Itna', 'Karimganj', 'Katiadi', 'Kishoreganj Sadar', 'Kuliarchar', 'Mithamain', 'Nikli', 'Pakundia', 'Tarail'],
      },
      {
        name: 'Madaripur',
        bn: 'মাদারীপুর',
        thanas: ['Madaripur Sadar', 'Kalkini', 'Rajoir', 'Shibchar'],
      },
      {
        name: 'Manikganj',
        bn: 'মানিকগঞ্জ',
        thanas: ['Daulatpur', 'Ghior', 'Harirampur', 'Manikganj Sadar', 'Saturia', 'Shivalaya', 'Singair'],
      },
      {
        name: 'Munshiganj',
        bn: 'মুন্সিগঞ্জ',
        thanas: ['Gazaria', 'Lohajang', 'Munshiganj Sadar', 'Sirajdikhan', 'Sreenagar', 'Tongibari'],
      },
      {
        name: 'Narayanganj',
        bn: 'নারায়ণগঞ্জ',
        thanas: ['Araihazar', 'Bandar', 'Narayanganj Sadar', 'Rupganj', 'Sonargaon'],
      },
      {
        name: 'Narsingdi',
        bn: 'নরসিংদী',
        thanas: ['Belabo', 'Monohardi', 'Narsingdi Sadar', 'Palash', 'Raipura', 'Shibpur'],
      },
      {
        name: 'Rajbari',
        bn: 'রাজবাড়ী',
        thanas: ['Baliakandi', 'Goalandaghat', 'Pangsha', 'Rajbari Sadar', 'Kalukhali'],
      },
      {
        name: 'Shariatpur',
        bn: 'শরীয়তপুর',
        thanas: ['Bhedarganj', 'Damudya', 'Gosairhat', 'Naria', 'Shariatpur Sadar', 'Zanjira'],
      },
      {
        name: 'Tangail',
        bn: 'টাঙ্গাইল',
        thanas: ['Basail', 'Bhuapur', 'Delduar', 'Dhanbari', 'Ghatail', 'Gopalpur', 'Kalihati', 'Madhupur', 'Mirzapur', 'Nagarpur', 'Sakhipur', 'Tangail Sadar'],
      },
    ],
  },
  {
    name: 'Chattogram',
    bn: 'চট্টগ্রাম',
    districts: [
      {
        name: 'Chattogram',
        bn: 'চট্টগ্রাম',
        thanas: ['Anwara', 'Banshkhali', 'Boalkhali', 'Chandanaish', 'Fatikchhari', 'Hathazari', 'Karnaphuli', 'Lohagara', 'Mirsharai', 'Patiya', 'Rangunia', 'Raozan', 'Sandwip', 'Satkania', 'Sitakunda', 'Chandgaon', 'Double Mooring', 'EPZ', 'Halishahar', 'Kotwali', 'Pahartali', 'Panchlaish', 'Patenga', 'Akbar Shah', 'Bakalia', 'Bandar', 'Bayezid', 'Chawkbazar'],
      },
      {
        name: 'Comilla',
        bn: 'কুমিল্লা',
        thanas: ['Barura', 'Brahmanpara', 'Burichang', 'Chandina', 'Chauddagram', 'Comilla Adarsha Sadar', 'Comilla Sadar Dakshin', 'Daudkandi', 'Debidwar', 'Homna', 'Laksam', 'Meghna', 'Monohorgonj', 'Muradnagar', 'Nangalkot', 'Titas'],
      },
      {
        name: "Cox's Bazar",
        bn: "কক্সবাজার",
        thanas: ['Chakaria', 'Coxs Bazar Sadar', 'Kutubdia', 'Maheshkhali', 'Pekua', 'Ramu', 'Teknaf', 'Ukhia'],
      },
      {
        name: 'Feni',
        bn: 'ফেনী',
        thanas: ['Chhagalnaiya', 'Daganbhuiyan', 'Feni Sadar', 'Fulgazi', 'Parshuram', 'Sonagazi'],
      },
      {
        name: 'Khagrachhari',
        bn: 'খাগড়াছড়ি',
        thanas: ['Dighinala', 'Khagrachhari Sadar', 'Lakshmichhari', 'Mahalchhari', 'Manikchhari', 'Matiranga', 'Panchhari', 'Ramgarh'],
      },
      {
        name: 'Lakshmipur',
        bn: 'লক্ষ্মীপুর',
        thanas: ['Lakshmipur Sadar', 'Raipur', 'Ramganj', 'Ramgati', 'Kamalnagar'],
      },
      {
        name: 'Noakhali',
        bn: 'নোয়াখালী',
        thanas: ['Begumganj', 'Chatkhil', 'Companiganj', 'Hatiya', 'Kabirhat', 'Noakhali Sadar', 'Senbagh', 'Sonaimuri', 'Subarnachar'],
      },
      {
        name: 'Rangamati',
        bn: 'রাঙ্গামাটি',
        thanas: ['Bagaichhari', 'Barkal', 'Belaichhari', 'Juraichhari', 'Kaptai', 'Kawkhali', 'Naniarchar', 'Langadu', 'Rajasthali', 'Rangamati Sadar', 'Naniarhat'],
      },
      {
        name: 'Brahmanbaria',
        bn: 'ব্রাহ্মণবাড়িয়া',
        thanas: ['Bancharampur', 'Brahmanbaria Sadar', 'Kasba', 'Nabinagar', 'Sarail', 'Ashuganj', 'Akhaura', 'Bijoynagar'],
      },
      {
        name: 'Chandpur',
        bn: 'চাঁদপুর',
        thanas: ['Chandpur Sadar', 'Faridganj', 'Haimchar', 'Haziganj', 'Kachua', 'Matlab', 'Shahrasti'],
      },
    ],
  },
  {
    name: 'Khulna',
    bn: 'খুলনা',
    districts: [
      {
        name: 'Khulna',
        bn: 'খুলনা',
        thanas: ['Batiaghata', 'Dacope', 'Dumuria', 'Koyra', 'Paikgachha', 'Phultala', 'Rupsa', 'Terokhada', 'Dighalia'],
      },
      {
        name: 'Bagerhat',
        bn: 'বাগেরহাট',
        thanas: ['Bagerhat Sadar', 'Chitalmari', 'Fakirhat', 'Kachua', 'Mollahat', 'Mongla', 'Morrelganj', 'Rampal', 'Sarankhola'],
      },
      {
        name: 'Chuadanga',
        bn: 'চুয়াডাঙ্গা',
        thanas: ['Alamdanga', 'Chuadanga Sadar', 'Damurhuda', 'Jibannagar', 'Kushtia'],
      },
      {
        name: 'Jessore',
        bn: 'যশোর',
        thanas: ['Abhaynagar', 'Bagherpara', 'Chaugachha', 'Jessore Sadar', 'Jhikargachha', 'Keshabpur', 'Manirampur', 'Sharsha'],
      },
      {
        name: 'Jhenaidah',
        bn: 'ঝিনাইদহ',
        thanas: ['Harinakunda', 'Jhenaidah Sadar', 'Kaliganj', 'Kotchandpur', 'Maheshpur', 'Shailkupa'],
      },
      {
        name: 'Kushtia',
        bn: 'কুষ্টিয়া',
        thanas: ['Bheramara', 'Daulatpur', 'Khoksa', 'Kumarkhali', 'Kushtia Sadar', 'Mirpur'],
      },
      {
        name: 'Magura',
        bn: 'মাগুরা',
        thanas: ['Magura Sadar', 'Mohammadpur', 'Shalikha', 'Sreepur'],
      },
      {
        name: 'Meherpur',
        bn: 'মেহেরপুর',
        thanas: ['Gangni', 'Meherpur Sadar', 'Mujibnagar'],
      },
      {
        name: 'Narail',
        bn: 'নড়াইল',
        thanas: ['Kalia', 'Lohagara', 'Narail Sadar'],
      },
      {
        name: 'Satkhira',
        bn: 'সাতক্ষীরা',
        thanas: ['Assasuni', 'Debhata', 'Kalaroa', 'Satkhira Sadar', 'Shyamnagar', 'Tala'],
      },
    ],
  },
  {
    name: 'Rajshahi',
    bn: 'রাজশাহী',
    districts: [
      {
        name: 'Rajshahi',
        bn: 'রাজশাহী',
        thanas: ['Bagha', 'Bagmara', 'Boalia', 'Charghat', 'Durgapur', 'Godagari', 'Mohanganj', 'Paba', 'Puthia', 'Tanore'],
      },
      {
        name: 'Bogura',
        bn: 'বগুড়া',
        thanas: ['Adamdighi', 'Bogra Sadar', 'Dhunat', 'Dhupchanchia', 'Gabtali', 'Kahaloo', 'Nandigram', 'Sariakandi', 'Shajahanpur', 'Sherpur', 'Shibganj', 'Sonatala'],
      },
      {
        name: 'Chapainawabganj',
        bn: 'চাঁপাইনবাবগঞ্জ',
        thanas: ['Bholahat', 'Chapainawabganj Sadar', 'Gomastapur', 'Nachole', 'Shibganj'],
      },
      {
        name: 'Joypurhat',
        bn: 'জয়পুরহাট',
        thanas: ['Akkelpur', 'Joypurhat Sadar', 'Kalai', 'Khetlal', 'Panchbibi'],
      },
      {
        name: 'Naogaon',
        bn: 'নওগাঁ',
        thanas: ['Atrai', 'Badalgachhi', 'Dhamoirhat', 'Manda', 'Mohadevpur', 'Naogaon Sadar', 'Niamatpur', 'Patnitala', 'Porsha', 'Raninagar', 'Sapahar'],
      },
      {
        name: 'Natore',
        bn: 'নাটোর',
        thanas: ['Bagatipara', 'Baraigram', 'Gurudaspur', 'Lalpur', 'Natore Sadar', 'Singra'],
      },
      {
        name: 'Nawabganj',
        bn: 'নবাবগঞ্জ',
        thanas: ['Nawabganj Sadar', 'Shibganj', 'Bholahat'],
      },
      {
        name: 'Pabna',
        bn: 'পাবনা',
        thanas: ['Atgharia', 'Bera', 'Bhangura', 'Faridpur', 'Ishwardi', 'Pabna Sadar', 'Santhia', 'Sujanagar'],
      },
      {
        name: 'Sirajganj',
        bn: 'সিরাজগঞ্জ',
        thanas: ['Belkuchi', 'Chauhali', 'Kamarkhanda', 'Kazipur', 'Raiganj', 'Shahjadpur', 'Sirajganj Sadar', 'Tarash', 'Ullahpara'],
      },
    ],
  },
  {
    name: 'Rangpur',
    bn: 'রংপুর',
    districts: [
      {
        name: 'Rangpur',
        bn: 'রংপুর',
        thanas: ['Badarganj', 'Gangachara', 'Kaunia', 'Mithapukur', 'Pirgachha', 'Pirganj', 'Rangpur Sadar', 'Taraganj'],
      },
      {
        name: 'Dinajpur',
        bn: 'দিনাজপুর',
        thanas: ['Birampur', 'Birganj', 'Biral', 'Bochaganj', 'Chirirbandar', 'Dinajpur Sadar', 'Ghoraghat', 'Hakimpur', 'Kaharole', 'Khansama', 'Nawabganj', 'Parbatipur', 'Fulbari'],
      },
      {
        name: 'Gaibandha',
        bn: 'গাইবান্ধা',
        thanas: ['Fulchhari', 'Gaibandha Sadar', 'Gobindaganj', 'Palashbari', 'Sadullapur', 'Saghata', 'Sundarganj'],
      },
      {
        name: 'Kurigram',
        bn: 'কুড়িগ্রাম',
        thanas: ['Bhurungamari', 'Char Rajibpur', 'Chilmari', 'Kurigram Sadar', 'Nageshwari', 'Phulbari', 'Rajarhat', 'Ulipur'],
      },
      {
        name: 'Lalmonirhat',
        bn: 'লালমনিরহাট',
        thanas: ['Aditmari', 'Hatibandha', 'Kaliganj', 'Lalmonirhat Sadar', 'Patgram'],
      },
      {
        name: 'Nilphamari',
        bn: 'নীলফামারী',
        thanas: ['Dimla', 'Domar', 'Jaldhaka', 'Kishoreganj', 'Nilphamari Sadar', 'Saidpur'],
      },
      {
        name: 'Panchagarh',
        bn: 'পঞ্চগড়',
        thanas: ['Atwari', 'Boda', 'Debiganj', 'Panchagarh Sadar', 'Tetulia'],
      },
      {
        name: 'Thakurgaon',
        bn: 'ঠাকুরগাঁও',
        thanas: ['Baliadangi', 'Haripur', 'Pirganj', 'Ranisankail', 'Thakurgaon Sadar'],
      },
    ],
  },
  {
    name: 'Barishal',
    bn: 'বরিশাল',
    districts: [
      {
        name: 'Barishal',
        bn: 'বরিশাল',
        thanas: ['Agailjhara', 'Babuganj', 'Bakerganj', 'Banaripara', 'Gaurnadi', 'Hizla', 'Barishal Sadar', 'Mehendiganj', 'Muladi', 'Wazirpur', 'Bhola'],
      },
      {
        name: 'Bhola',
        bn: 'ভোলা',
        thanas: ['Bhola Sadar', 'Burhanuddin', 'Char Fasson', 'Daulatkhan', 'Lalmohan', 'Manpura', 'Tazumuddin'],
      },
      {
        name: 'Jhalokati',
        bn: 'ঝালকাঠি',
        thanas: ['Jhalokati Sadar', 'Kathalia', 'Nalchity', 'Rajapur'],
      },
      {
        name: 'Patuakhali',
        bn: 'পটুয়াখালী',
        thanas: ['Bauphal', 'Dashmina', 'Dumki', 'Galachipa', 'Kalapara', 'Mirzaganj', 'Patuakhali Sadar', 'Rangabali'],
      },
      {
        name: 'Pirojpur',
        bn: 'পিরোজপুর',
        thanas: ['Bhandaria', 'Kawkhali', 'Mathbaria', 'Nazirpur', 'Nesarabad', 'Pirojpur Sadar', 'Zianagar'],
      },
      {
        name: 'Barguna',
        bn: 'বরগুনা',
        thanas: ['Amtali', 'Bamna', 'Barguna Sadar', 'Betagi', 'Patharghata', 'Taltali'],
      },
    ],
  },
  {
    name: 'Sylhet',
    bn: 'সিলেট',
    districts: [
      {
        name: 'Sylhet',
        bn: 'সিলেট',
        thanas: ['Balaganj', 'Beanibazar', 'Bishwanath', 'Companiganj', 'Dakshin Surma', 'Fenchuganj', 'Golapganj', 'Gowainghat', 'Jaintiapur', 'Kanaighat', 'Osmani Nagar', 'Sylhet Sadar', 'Zakiganj'],
      },
      {
        name: 'Habiganj',
        bn: 'হবিগঞ্জ',
        thanas: ['Ajmiriganj', 'Bahubal', 'Baniachong', 'Chunarughat', 'Habiganj Sadar', 'Lakhai', 'Madhabpur', 'Nabiganj', 'Shaistaganj'],
      },
      {
        name: 'Moulvibazar',
        bn: 'মৌলভীবাজার',
        thanas: ['Barlekha', 'Juri', 'Kamalganj', 'Kulaura', 'Moulvibazar Sadar', 'Rajnagar', 'Sreemangal'],
      },
      {
        name: 'Sunamganj',
        bn: 'সুনামগঞ্জ',
        thanas: ['Bishwamvarpur', 'Chhatak', 'Dakshin Sunamganj', 'Derai', 'Dharampasha', 'Dowarabazar', 'Jagannathpur', 'Jamalganj', 'Sulla', 'Sunamganj Sadar', 'Tahirpur'],
      },
    ],
  },
  {
    name: 'Mymensingh',
    bn: 'ময়মনসিংহ',
    districts: [
      {
        name: 'Mymensingh',
        bn: 'ময়মনসিংহ',
        thanas: ['Bhaluka', 'Dhobaura', 'Fulbaria', 'Gaffargaon', 'Gauripur', 'Haluaghat', 'Ishwarganj', 'Muktagachha', 'Mymensingh Sadar', 'Nandail', 'Phulpur', 'Trishal', 'Tarakanda'],
      },
      {
        name: 'Jamalpur',
        bn: 'জামালপুর',
        thanas: ['Baksiganj', 'Dewanganj', 'Islampur', 'Jamalpur Sadar', 'Madarganj', 'Melandaha', 'Sarishabari'],
      },
      {
        name: 'Netrokona',
        bn: 'নেত্রকোণা',
        thanas: ['Barhatta', 'Durgapur', 'Kalmakanda', 'Kendua', 'Khaliajuri', 'Madan', 'Mohanganj', 'Netrokona Sadar', 'Purbadhala', 'Atpara'],
      },
      {
        name: 'Sherpur',
        bn: 'শেরপুর',
        thanas: ['Jhenaigati', 'Nakla', 'Nalitabari', 'Sherpur Sadar', 'Sreebardi'],
      },
    ],
  },
];

export function getDistricts(divisionName: string): District[] {
  const div = bangladeshLocations.find((d) => d.name === divisionName || d.bn === divisionName);
  return div ? div.districts : [];
}

export function getThanas(divisionName: string, districtName: string): string[] {
  const div = bangladeshLocations.find((d) => d.name === divisionName || d.bn === divisionName);
  if (!div) return [];
  const dist = div.districts.find((d) => d.name === districtName || d.bn === districtName);
  return dist ? dist.thanas : [];
}
