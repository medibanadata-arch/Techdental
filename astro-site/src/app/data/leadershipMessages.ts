/**
 * Leadership messages carried over from the old techdentalcare.com pages
 * (/message-from-ceo, /message-from-medical-director,
 * /message-from-head-of-human-resources). Those URLs now redirect to the
 * team page, so the messages live here to keep the content on the site.
 */

export interface LeadershipMessage {
    id: string;
    title: string;
    titleBn: string;
    paragraphs: string[];
    paragraphsBn: string[];
    name: string;
    role: string;
    roleBn: string;
}

export const LEADERSHIP_MESSAGES: LeadershipMessage[] = [
    {
        id: 'ceo',
        title: 'Message from the CEO',
        titleBn: 'প্রধান নির্বাহী কর্মকর্তার বার্তা',
        paragraphs: [
            'I hope this message finds you well. It is with great pleasure and gratitude that I reach out to you on behalf of the entire Tech Dental team.',
            'As the CEO, I want to take a moment to express my sincere appreciation for your trust in us as your chosen dental care provider.',
            'At Tech Dental, our commitment to excellence extends beyond the realm of dental procedures — it encompasses the relationships we build with each and every one of our patients. Your well-being and satisfaction are at the core of everything we do, and we are truly honored to be a part of your oral health journey.',
            'It is your confidence in our clinic that has propelled Tech Dental to its renowned status. We understand the importance of your smiles and oral health, and we are dedicated to providing you with the highest quality care possible. Our team of skilled professionals is here to ensure that your experience at Tech Dental is not only effective but also comfortable and compassionate.',
            'As we continue to embrace advancements in dental technology and best practices, we remain steadfast in our commitment to delivering personalised and comprehensive care to meet your unique needs. Your feedback and trust inspire us to continually strive for excellence, and we are grateful for the opportunity to serve you.',
            'Thank you for choosing Tech Dental. We look forward to being your partner in maintaining a healthy and vibrant smile for years to come. If there is anything we can do to enhance your experience or address any concerns, please do not hesitate to reach out.',
            'Wishing you continued health and happiness.',
        ],
        paragraphsBn: [
            'আশা করি এই বার্তাটি আপনাকে সুস্থ অবস্থায় পৌঁছাবে। টেক ডেন্টালের পুরো টিমের পক্ষ থেকে আমি অত্যন্ত আনন্দ ও কৃতজ্ঞতার সঙ্গে আপনার সঙ্গে যোগাযোগ করছি।',
            'প্রধান নির্বাহী কর্মকর্তা হিসেবে আমি একটু সময় নিয়ে আমাদের ওপর আস্থা রাখার জন্য আন্তরিক ধন্যবাদ জানাতে চাই — আপনি আমাদেরকেই আপনার ডেন্টাল চিকিৎসার জন্য বেছে নিয়েছেন।',
            'টেক ডেন্টালে আমাদের শ্রেষ্ঠত্বের প্রতিশ্রুতি শুধু ডেন্টাল চিকিৎসার মধ্যে সীমাবদ্ধ নয় — এটি প্রতিটি রোগীর সঙ্গে গড়ে তোলা সম্পর্কের মধ্যেও প্রতিফলিত হয়। আপনার সুস্থতা ও সন্তুষ্টিই আমাদের সব কাজের কেন্দ্রে, এবং আপনার মুখের স্বাস্থ্যের যাত্রার অংশ হতে পেরে আমরা সত্যিই গর্বিত।',
            'আপনাদের আস্থাই টেক ডেন্টালকে আজকের এই প্রতিষ্ঠানে পৌঁছাতে সাহায্য করেছে। আপনার হাসি ও মুখের স্বাস্থ্যের গুরুত্ব আমরা বুঝি, তাই সর্বোচ্চ মানের সেবা দিতে আমরা প্রতিশ্রুতিবদ্ধ। আমাদের দক্ষ পেশাজীবীদের টিম নিশ্চিত করে যে টেক ডেন্টালে আপনার অভিজ্ঞতা শুধু কার্যকর নয়, বরং আরামদায়ক ও সহানুভূতিপূর্ণ হবে।',
            'ডেন্টাল প্রযুক্তি ও সর্বোত্তম চর্চার নতুন নতুন অগ্রগতি আমরা গ্রহণ করে চলেছি, এবং আপনার ব্যক্তিগত প্রয়োজন অনুযায়ী যত্নশীল ও পূর্ণাঙ্গ সেবা দেওয়ার প্রতিশ্রুতিতে আমরা অবিচল। আপনার মতামত ও আস্থাই আমাদের আরও ভালো করার প্রেরণা দেয়; আপনাদের সেবা করার সুযোগ পেয়ে আমরা কৃতজ্ঞ।',
            'টেক ডেন্টাল বেছে নেওয়ার জন্য ধন্যবাদ। আগামী বহু বছর আপনার সুস্থ ও উজ্জ্বল হাসির সঙ্গী হতে আমরা আগ্রহী। আপনার অভিজ্ঞতা আরও ভালো করতে বা কোনো উদ্বেগের বিষয় থাকলে নির্দ্বিধায় আমাদের জানাবেন।',
            'আপনার সুস্থতা ও সুখ কামনা করছি।',
        ],
        name: 'Md. Noman Khan',
        role: 'Chief Executive Officer',
        roleBn: 'প্রধান নির্বাহী কর্মকর্তা',
    },
    {
        id: 'medical-director',
        title: 'Message from the Medical Director',
        titleBn: 'মেডিকেল ডিরেক্টরের বার্তা',
        paragraphs: [
            'I trust this message finds you in good health and spirits. It is my distinct pleasure to extend my warmest greetings to each of you as the Medical Director of Tech Dental.',
            'In this role, I am honoured to lead a team of dedicated healthcare professionals committed to delivering exceptional dental care with a focus on your overall well-being.',
            'At Tech Dental, our mission goes beyond addressing immediate dental needs; it is centred on promoting holistic health and wellness. Our team of experienced clinicians, supported by cutting-edge technology, is dedicated to providing you with comprehensive, compassionate and patient-centric care.',
            'As the Medical Director, I am deeply committed to ensuring that our clinic remains at the forefront of advancements in dental medicine. We continuously strive to integrate the latest research, techniques and technologies into our practice to elevate the standard of care you receive. Our goal is not only to meet but to exceed your expectations, fostering a positive and empowering experience at Tech Dental.',
            'Your health and satisfaction are our top priorities. We understand the significance of oral health in the broader context of overall well-being, and we are here to partner with you on your journey to optimal health. Whether you are visiting us for preventive care, restorative procedures or cosmetic enhancements, our team is dedicated to providing personalised, evidence-based and effective solutions tailored to your unique needs.',
            'As we move forward, we are excited about the possibilities that lie ahead. Tech Dental remains steadfast in its commitment to delivering excellence in dental healthcare, and I am confident that together with our outstanding team, we will continue to set new standards in the field.',
            'Thank you for entrusting us with your oral health. Your trust inspires us to continually strive for excellence, and we look forward to serving you with the highest level of care.',
            'Wishing you and your loved ones continued health and wellness.',
        ],
        paragraphsBn: [
            'আশা করি এই বার্তাটি আপনাকে সুস্থ ও প্রফুল্ল অবস্থায় পৌঁছাবে। টেক ডেন্টালের মেডিকেল ডিরেক্টর হিসেবে আপনাদের প্রত্যেককে আন্তরিক শুভেচ্ছা জানাতে পেরে আমি অত্যন্ত আনন্দিত।',
            'এই দায়িত্বে আমি এমন এক নিবেদিত স্বাস্থ্যসেবা পেশাজীবীদের টিমের নেতৃত্ব দেওয়ার সুযোগ পেয়েছি, যারা আপনার সার্বিক সুস্থতাকে গুরুত্ব দিয়ে ব্যতিক্রমী ডেন্টাল সেবা দিতে প্রতিশ্রুতিবদ্ধ।',
            'টেক ডেন্টালে আমাদের লক্ষ্য শুধু তাৎক্ষণিক দাঁতের সমস্যা সমাধান নয়; এটি সার্বিক স্বাস্থ্য ও সুস্থতাকে এগিয়ে নেওয়ার ওপর কেন্দ্রীভূত। অভিজ্ঞ চিকিৎসকদের আমাদের টিম আধুনিক প্রযুক্তির সহায়তায় আপনার জন্য পূর্ণাঙ্গ, সহানুভূতিপূর্ণ ও রোগীকেন্দ্রিক সেবা দিতে কাজ করে।',
            'মেডিকেল ডিরেক্টর হিসেবে আমাদের ক্লিনিক যেন ডেন্টাল চিকিৎসার সর্বশেষ অগ্রগতির সঙ্গে সবসময় এগিয়ে থাকে, সে বিষয়ে আমি গভীরভাবে প্রতিশ্রুতিবদ্ধ। আপনার পাওয়া সেবার মান আরও উন্নত করতে আমরা নিয়মিত নতুন গবেষণা, কৌশল ও প্রযুক্তি আমাদের চর্চায় যুক্ত করি। আমাদের লক্ষ্য আপনার প্রত্যাশা পূরণ করা নয় শুধু, বরং তা ছাড়িয়ে যাওয়া — এবং টেক ডেন্টালে একটি ইতিবাচক ও উৎসাহব্যঞ্জক অভিজ্ঞতা তৈরি করা।',
            'আপনার স্বাস্থ্য ও সন্তুষ্টিই আমাদের সর্বোচ্চ অগ্রাধিকার। সার্বিক সুস্থতার বৃহত্তর প্রেক্ষাপটে মুখের স্বাস্থ্যের গুরুত্ব আমরা বুঝি, তাই আপনার সুস্থতার যাত্রায় আমরা আপনার সঙ্গী হতে চাই। প্রতিরোধমূলক সেবা, পুনর্গঠনমূলক চিকিৎসা বা সৌন্দর্যবর্ধক চিকিৎসা — যে কারণেই আসুন না কেন, আপনার নিজস্ব প্রয়োজন অনুযায়ী ব্যক্তিগতকৃত, প্রমাণভিত্তিক ও কার্যকর সমাধান দিতে আমাদের টিম প্রতিশ্রুতিবদ্ধ।',
            'আগামীর সম্ভাবনা নিয়ে আমরা উৎসাহিত। ডেন্টাল স্বাস্থ্যসেবায় শ্রেষ্ঠত্ব দেওয়ার প্রতিশ্রুতিতে টেক ডেন্টাল অবিচল, এবং আমাদের অসাধারণ টিমের সঙ্গে মিলে আমরা এই ক্ষেত্রে নতুন মানদণ্ড স্থাপন করে চলব — এই বিষয়ে আমি আত্মবিশ্বাসী।',
            'আপনার মুখের স্বাস্থ্যের দায়িত্ব আমাদের উপর অর্পণ করার জন্য ধন্যবাদ। আপনার আস্থাই আমাদের আরও ভালো করার প্রেরণা দেয়, এবং সর্বোচ্চ মানের সেবা দিয়ে আপনার পাশে থাকতে আমরা আগ্রহী।',
            'আপনার ও আপনার প্রিয়জনের সুস্থতা ও মঙ্গল কামনা করছি।',
        ],
        name: 'Prof. Dr. Nafees Uddin Chowdhury',
        role: 'Medical Director',
        roleBn: 'মেডিকেল ডিরেক্টর',
    },
    {
        id: 'hr',
        title: 'Message from the Head of Human Resources',
        titleBn: 'মানবসম্পদ প্রধানের বার্তা',
        paragraphs: [
            'At Tech Dental, we believe that great patient care starts with a great team. Our people are at the heart of everything we do — from doctors, dental assistants and front-office teams to our corporate and administrative professionals working behind the scenes. Every role contributes to creating a seamless experience for our patients and a strong, thriving organisation.',
            'As an HR team, our focus is to build a workplace where people feel valued, respected and supported. We believe in providing our employees with the right environment, resources and opportunities to grow both personally and professionally. By encouraging teamwork, open communication, continuous learning and recognition, we strive to create a culture where everyone feels proud to be part of Tech Dental.',
            'As we continue to grow, we are always looking for talented and passionate individuals who share our commitment to excellence and care. Whether you are a healthcare professional or a corporate professional, Tech Dental offers an environment where your skills, ideas and wellbeing are valued. We are not just building a workforce — we are building a family that grows together and makes a difference together.',
        ],
        paragraphsBn: [
            'টেক ডেন্টালে আমরা বিশ্বাস করি, দুর্দান্ত রোগীসেবার শুরু হয় একটি দুর্দান্ত টিম দিয়ে। ডাক্তার, ডেন্টাল অ্যাসিস্ট্যান্ট ও ফ্রন্ট-অফিস টিম থেকে শুরু করে পর্দার আড়ালে কাজ করা কর্পোরেট ও প্রশাসনিক পেশাজীবী — আমাদের মানুষরাই সব কাজের কেন্দ্রে। প্রতিটি ভূমিকাই আমাদের রোগীদের জন্য নিরবচ্ছিন্ন অভিজ্ঞতা এবং একটি শক্তিশালী, সমৃদ্ধ প্রতিষ্ঠান গড়ে তুলতে অবদান রাখে।',
            'এইচআর টিম হিসেবে আমাদের লক্ষ্য এমন একটি কর্মস্থল গড়া, যেখানে মানুষ নিজেকে মূল্যবান, সম্মানিত ও সহায়তাপ্রাপ্ত মনে করে। কর্মীদের ব্যক্তিগত ও পেশাগতভাবে এগিয়ে যাওয়ার জন্য সঠিক পরিবেশ, সম্পদ ও সুযোগ দেওয়াই আমাদের বিশ্বাস। দলগত কাজ, খোলামেলা যোগাযোগ, নিরন্তর শিক্ষা ও স্বীকৃতিকে উৎসাহিত করে আমরা এমন সংস্কৃতি গড়তে চাই, যেখানে প্রত্যেকে টেক ডেন্টালের অংশ হতে গর্বিত বোধ করে।',
            'আমরা যত এগিয়ে যাচ্ছি, ততই এমন প্রতিভাবান ও অনুরাগী মানুষ খুঁজছি যারা আমাদের শ্রেষ্ঠত্ব ও যত্নের প্রতিশ্রুতিতে বিশ্বাস করেন। আপনি স্বাস্থ্যসেবা পেশাজীবী হোন বা কর্পোরেট পেশাজীবী — টেক ডেন্টালে এমন পরিবেশ পাবেন যেখানে আপনার দক্ষতা, ধারণা ও সুস্থতাকে মূল্য দেওয়া হয়। আমরা শুধু কর্মীবাহিনী গড়ছি না — আমরা একটি পরিবার গড়ছি, যা একসঙ্গে বেড়ে ওঠে এবং একসঙ্গে পরিবর্তন আনে।',
        ],
        name: 'Sornaly Ahmed',
        role: 'Head of Human Resources',
        roleBn: 'মানবসম্পদ প্রধান',
    },
];
