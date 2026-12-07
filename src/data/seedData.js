export const SITE_CONFIG = {
  whatsappNumber: '2348106440538',
  displayPhone: '08106440538',
  siteName: 'AQMedTech Innovations',
};

export const PORTFOLIO_PROJECTS = [
  {
    id: 1,
    title: 'PharmaQuiz AI',
    subtitle: 'Interactive Pharmacology Platform',
    category: 'Health-Tech',
    description:
      'AI-powered pharmacology quiz app for medical students and pharmacy professionals. Features adaptive learning, drug interaction checkers, and performance analytics.',
    techStack: ['React', 'Node.js', 'OpenAI API', 'PostgreSQL'],
    imageUrl: 'https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?w=600',
    liveUrl: 'https://pharmaquiz-demo.vercel.app',
    featured: true,
    year: 2024,
  },
  {
    id: 2,
    title: 'ClinicFlow Patient Portal',
    subtitle: 'Seamless Healthcare Management',
    category: 'Health-Tech',
    description:
      'Full telemedicine and patient management portal for private clinics. Includes appointment booking, teleconsultations, digital prescriptions, and payment integration.',
    techStack: ['Next.js', 'Supabase', 'Tailwind', 'Stripe'],
    imageUrl: 'https://images.unsplash.com/photo-1587351021355-a479a299d2f9?w=600',
    liveUrl: 'https://clinicflow-portal.vercel.app',
    featured: true,
    year: 2024,
  },
  {
    id: 3,
    title: 'Enterprise E-Commerce Suite',
    subtitle: 'High-Conversion B2B/B2C Platform',
    category: 'E-Commerce',
    description:
      'Custom multi-vendor e-commerce platform with real-time inventory, automated invoicing, logistics tracking, and a CRM dashboard for a Lagos-based retail group.',
    techStack: ['React', 'Django', 'Redis', 'AWS S3'],
    imageUrl: 'https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?w=600',
    liveUrl: 'https://shop-suite-demo.vercel.app',
    featured: false,
    year: 2023,
  },
  {
    id: 4,
    title: 'AQMedTech Ecosystem',
    subtitle: 'The Platform You Are On Now',
    category: 'Full-Stack',
    description:
      'The AQMedTech Innovations platform itself — a multi-pillar digital ecosystem combining a tech agency portfolio, product ad marketplace, and expert health-tech news hub.',
    techStack: ['React', 'Vite', 'Supabase', 'Tailwind CSS'],
    imageUrl: 'https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=600',
    liveUrl: 'https://aqmedtech.github.io/aqmedtech-website/',
    featured: true,
    year: 2024,
  },
];

export const SEED_ADS = [
  {
    id: 1,
    title: 'Premium Digital Blood Pressure Monitor',
    price: '₦45,000',
    priceUSD: '$28',
    category: 'Medical Equipment',
    description:
      'Accurate upper-arm digital BP monitor with memory storage for 60 readings, irregular heartbeat detection, and large LCD display. Ideal for home and clinical use.',
    sellerName: 'AQMedTech Store',
    sellerWhatsapp: '2348106440538',
    imageUrl: 'https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?w=600',
    duration: '30 Days (Active)',
    featured: true,
  },
  {
    id: 2,
    title: '3M Littmann Classic III Diagnostic Stethoscope',
    price: '₦95,000',
    priceUSD: '$60',
    category: 'Medical Equipment',
    description:
      'High acoustic sensitivity for performing general physical assessments. Features dual-tunable diaphragms and next-generation tubing. Ideal for medical students and consultants.',
    sellerName: 'MedEquip Direct',
    sellerWhatsapp: '2348106440538',
    imageUrl: 'https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?w=600',
    duration: '30 Days (Active)',
    featured: true,
  },
  {
    id: 3,
    title: 'Clinical Hospital Management Software (EMR)',
    price: 'From ₦250,000',
    priceUSD: 'From $160',
    category: 'Software & Digital Services',
    description:
      'Cloud-based Clinic & Hospital EMR system. Includes patient billing, pharmacy inventory, lab results routing, and HMO claims management with 24/7 technical support.',
    sellerName: 'AQMedTech Systems',
    sellerWhatsapp: '2348106440538',
    imageUrl: 'https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=600',
    duration: 'Active Partner',
    featured: true,
  },
  {
    id: 4,
    title: 'Portable Fingertip Pulse Oximeter with OLED Display',
    price: '₦18,500',
    priceUSD: '$12',
    category: 'Health & Wellness',
    description:
      'Quickly measures SpO2 oxygen saturation and pulse rate. Battery operated with auto power-off. Tested and certified for clinics and personal home monitoring.',
    sellerName: 'CarePoint Diagnostics',
    sellerWhatsapp: '2348123456789',
    imageUrl: 'https://images.unsplash.com/photo-1584017911766-d451b3d0e843?w=600',
    duration: '14 Days (Active)',
    featured: false,
  },
  {
    id: 5,
    title: 'Apple Watch Series 9 (ECG & Blood Oxygen Sensor)',
    price: '₦380,000',
    priceUSD: '$240',
    category: 'Tech & Office Gadgets',
    description:
      'Powerful health smartwatch featuring certified ECG app, fall detection, crash detection, and fitness tracking. Brand new sealed unit with 1-year warranty.',
    sellerName: 'TechHub Ikeja',
    sellerWhatsapp: '2347012345678',
    imageUrl: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=600',
    duration: '30 Days (Active)',
    featured: true,
  },
];

export const SEED_ARTICLES = [
  {
    id: 1,
    title: 'Understanding Hypertension: A Silent Threat Every Nigerian Should Know',
    category: 'Health & Medicine',
    authorName: 'Dr. Amina Bello',
    authorCredential: 'MBBS, MPH — Cardiologist, Lagos University Teaching Hospital',
    authorRole: 'verified-doctor',
    authorBio:
      'Consultant Cardiologist at LUTH with over 12 years of clinical research experience focusing on cardiovascular risk mitigation and hypertension control across Sub-Saharan Africa.',
    authorLinkedin: 'https://linkedin.com',
    status: 'approved',
    views: 342,
    likes: 28,
    readTime: '8 min',
    date: 'Nov 5, 2024',
    coverImage: 'https://images.unsplash.com/photo-1559757148-5c350d0d3c56?w=800',
    content: `Hypertension, commonly known as high blood pressure, is one of the most dangerous yet underdiagnosed conditions affecting Nigerians today. It occurs when the force of blood pushing against the walls of your arteries is consistently too high — typically defined as a reading of 140/90 mmHg or above. What makes hypertension particularly treacherous is that it rarely announces itself. Most people feel perfectly fine for years while the condition silently damages their heart, kidneys, eyes, and blood vessels. This is why cardiologists and public health experts refer to it as "the silent killer." By the time symptoms appear — if they appear at all — serious organ damage may already have occurred.

The burden of hypertension in Nigeria is alarming and growing. Studies published in the Nigerian Journal of Cardiology estimate that over 38% of Nigerian adults are hypertensive, yet fewer than a third of them are aware of their condition. The situation is compounded by limited access to routine health screenings, particularly in rural areas, and a cultural tendency to seek medical care only when symptoms become severe. With a population of over 200 million, this means tens of millions of Nigerians are walking around with dangerously high blood pressure and have no idea. The economic and social cost — in strokes, heart attacks, and kidney failure — is enormous.

Several risk factors are especially prevalent in the Nigerian context. High dietary salt intake is a major culprit; many traditional Nigerian dishes are prepared with significant amounts of sodium, and processed foods are increasingly popular in urban areas. Chronic stress — from economic pressures, long commutes, job insecurity, and family responsibilities — is another powerful driver that is often dismissed as simply "life." Genetics also plays a significant role; if one or both of your parents had hypertension, your risk is substantially higher. Other contributors include physical inactivity, obesity, excessive alcohol consumption, and tobacco use.

What symptoms should you watch for? The frustrating truth is that most people experience no symptoms at all. Some may notice occasional headaches, particularly at the back of the head in the mornings, mild dizziness, nosebleeds, or a feeling of pressure behind the eyes. However, these symptoms are non-specific and easily attributed to other causes. The only reliable way to know your blood pressure is to measure it. Adults should have their blood pressure checked at least once every year, and more frequently if they have risk factors. Home blood pressure monitors are now widely available and affordable in Nigeria, making regular self-monitoring a realistic option for many families.

The good news is that hypertension is both preventable and manageable. Lifestyle changes can make a tremendous difference: reducing salt intake, eating more fruits, vegetables, and whole grains, exercising for at least 30 minutes most days of the week, maintaining a healthy weight, limiting alcohol, and quitting smoking. Managing stress through prayer, leisure activities, adequate sleep, and social support is equally important. For many patients, however, lifestyle changes alone are not enough, and antihypertensive medications prescribed by a doctor become necessary. If you are over 35 or have not had your blood pressure checked recently, please see a healthcare provider. Early detection saves lives.`,
    comments: [
      {
        id: 1,
        name: 'Fatima Aliyu',
        text: "Thank you Doctor. My father was recently diagnosed with high blood pressure and we didn't know the symptoms until it was bad. How often should he check his BP at home?",
        date: 'Nov 6, 2024',
        authorReply:
          "Thank you for reaching out, Fatima. For someone newly diagnosed, checking BP twice daily — morning before meals and evening — is ideal. Keep a log to share with his doctor. Also ensure he's taking his medications consistently and reducing his salt and stress levels.",
      },
      {
        id: 2,
        name: 'Emeka Okonkwo',
        text: "This is very educating! I had no idea hypertension can run in families. Should I start monitoring mine even though I'm only 32?",
        date: 'Nov 7, 2024',
        authorReply: null,
      },
    ],
  },
  {
    id: 2,
    title: 'How AI is Revolutionizing Healthcare in West Africa',
    category: 'Tech & Innovation',
    authorName: 'Mr. Chukwudi Okafor',
    authorCredential: 'MSc Computer Science — HealthTech Writer & Digital Health Consultant',
    authorRole: 'tech-contributor',
    authorBio:
      'Health-tech engineer and founder specializing in clinical decision support systems and telemedicine interoperability for African healthcare providers.',
    authorLinkedin: 'https://linkedin.com',
    status: 'approved',
    views: 215,
    likes: 19,
    readTime: '6 min',
    date: 'Nov 3, 2024',
    coverImage: 'https://images.unsplash.com/photo-1576091160550-2173dba999ef?w=800',
    content: `Artificial intelligence is no longer a futuristic concept confined to Silicon Valley labs — it is actively reshaping healthcare delivery across West Africa. From AI-powered diagnostic tools that can detect tuberculosis and malaria from chest X-rays and microscopy slides, to intelligent chatbots triaging patients before they set foot in a clinic, the technology is arriving faster than many anticipated. In a region historically underserved by healthcare infrastructure, AI is not merely an upgrade; it is in many cases filling critical gaps left by a severe shortage of specialists and diagnostic equipment.

Nigeria's digital health startup ecosystem has matured remarkably over the past five years. Companies like MDaaS Global are deploying affordable, tech-enabled diagnostic centres in underserved communities, while platforms like Helium Health are digitizing hospital records for over 500 health facilities. Ubenwa, a startup that uses AI to analyze infant cry patterns to detect birth asphyxia, has garnered global recognition for its life-saving potential.

Diagnostic AI represents one of the most exciting frontiers. Tools trained on vast datasets of medical images can now identify diabetic retinopathy from fundus photographs and flag abnormal ECG readings with accuracy comparable to experienced clinicians. As infrastructure improves, AI-powered healthcare in West Africa will pioneer solutions uniquely suited to emerging markets.`,
    comments: [
      {
        id: 4,
        name: 'Dr. Yemi Coker',
        text: 'Excellent overview! AI is especially promising for radiology interpretation where we have a severe shortage of specialists in Nigeria.',
        date: 'Nov 4, 2024',
        authorReply: 'Great point, Dr. Coker! Tools like Zipline and MDaaS are already paving the way.',
      },
    ],
  },
];

export const SEED_CONTRIBUTORS = [
  {
    id: 1,
    name: 'Dr. Amina Bello',
    email: 'amina.bello@luth.org',
    pillar: 'medical',
    roleName: 'Verified Medical Doctor',
    credentials: 'MBBS, MPH — Cardiologist, LUTH',
    licenseOrLink: 'MDCN/84920',
    bio: 'Consultant Cardiologist at LUTH with 12+ years experience in preventive cardiology.',
    status: 'approved',
    date: 'Nov 1, 2024',
  },
  {
    id: 2,
    name: 'Mr. Chukwudi Okafor',
    email: 'c.okafor@healthtech.ng',
    pillar: 'tech',
    roleName: 'Tech & Systems Specialist',
    credentials: 'MSc Computer Science — HealthTech Writer',
    licenseOrLink: 'https://linkedin.com/in/chuka-tech',
    bio: 'Specializing in clinical decision support and telemedicine systems.',
    status: 'approved',
    date: 'Nov 2, 2024',
  },
  {
    id: 3,
    name: 'Dr. Kemi Adeleke',
    email: 'kemi.adeleke@pharmplus.com',
    pillar: 'medical',
    roleName: 'Clinical Pharmacist',
    credentials: 'PharmD, BCNSP — Clinical Specialist',
    licenseOrLink: 'PCN/REG/39201',
    bio: 'Hospital pharmacy specialist and rational drug therapy advocate.',
    status: 'pending',
    date: 'Just now',
  },
  {
    id: 4,
    name: 'Engr. Fatima Sani',
    email: 'fatima.sani@medcloud.io',
    pillar: 'tech',
    roleName: 'AI Research Engineer',
    credentials: 'BEng Software, MSc Artificial Intelligence',
    licenseOrLink: 'https://github.com/fatima-ai',
    bio: 'Working on diagnostic computer vision models for African primary care.',
    status: 'pending',
    date: 'Just now',
  },
];

export function compressImageFile(file, maxWidth = 1200, quality = 0.78) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (event) => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        let width = img.naturalWidth || img.width;
        let height = img.naturalHeight || img.height;
        if (!width || !height) {
          reject(new Error('Invalid image dimensions'));
          return;
        }
        if (width > maxWidth) {
          height = Math.round((height * maxWidth) / width);
          width = maxWidth;
        }
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, width, height);
        const webp = canvas.toDataURL('image/webp', quality);
        resolve(webp.startsWith('data:image/webp') ? webp : canvas.toDataURL('image/jpeg', quality));
      };
      img.onerror = reject;
      img.src = event.target.result;
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

export function compressImageToBlob(file, maxWidth = 1200, quality = 0.78) {
  return new Promise((resolve, reject) => {
    const objectUrl = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(objectUrl);
      const canvas = document.createElement('canvas');
      let width = img.naturalWidth || img.width;
      let height = img.naturalHeight || img.height;
      if (!width || !height) {
        reject(new Error('Invalid image dimensions'));
        return;
      }
      if (width > maxWidth) {
        height = Math.round((height * maxWidth) / width);
        width = maxWidth;
      }
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext('2d');
      ctx.drawImage(img, 0, 0, width, height);
      canvas.toBlob(
        (blob) => {
          if (blob && blob.size > 0) {
            resolve(blob);
          } else {
            canvas.toBlob(
              (jpegBlob) => (jpegBlob ? resolve(jpegBlob) : reject(new Error('Canvas compression failed'))),
              'image/jpeg',
              quality
            );
          }
        },
        'image/webp',
        quality
      );
    };
    img.onerror = (err) => {
      URL.revokeObjectURL(objectUrl);
      reject(err);
    };
    img.src = objectUrl;
  });
}

export function loadData(key, fallback) {
  try {
    const stored = localStorage.getItem(key);
    return stored ? JSON.parse(stored) : fallback;
  } catch (e) {
    return fallback;
  }
}

export function saveData(key, data) {
  try {
    localStorage.setItem(key, JSON.stringify(data));
  } catch (e) {
    console.error('Failed to save data:', e);
  }
}

export function initializeData() {
  if (localStorage.getItem('aqmt_schema_version') !== '2.5') {
    saveData('aqmt_ads', SEED_ADS);
    saveData('aqmt_articles', SEED_ARTICLES);
    saveData('aqmt_portfolio', PORTFOLIO_PROJECTS);
    saveData('aqmt_contributors', SEED_CONTRIBUTORS);
    localStorage.setItem('aqmt_schema_version', '2.5');
    localStorage.setItem('aqmt_initialized', 'true');
  }
}
