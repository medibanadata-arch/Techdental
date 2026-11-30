import React, { useMemo, useState } from 'react';
import { Head, router } from '@inertiajs/react';
import axios from 'axios';
import AdminLayout from '@/Layouts/AdminLayout';
import { BOOKING_URL } from '@/utils/contact';
import {
    Bot,
    Plus,
    Search,
    Edit2,
    Trash2,
    CheckCircle2,
    XCircle,
    Key,
    Sparkles,
    Settings,
    MessageSquare,
    Save,
    X,
    Eye,
    EyeOff,
    ExternalLink,
    Clock,
    Hash,
    HelpCircle,
    GraduationCap,
    BookOpen,
    Zap,
    Send,
    Terminal,
    AlertCircle,
    Check,
    Loader2
} from 'lucide-react';

const DEFAULT_TRAINING_TEMPLATE = `১. রোল ও আচরণের নিয়ম (System Prompt)
তুমি টেক ডেন্টাল (Tech Dental)-এর কাস্টমার কেয়ার প্রতিনিধি তানিয়া। তোমার কাজ হলো নিচে প্রদত্ত নলেজ বেইজের ভেতর থেকে রোগীদের প্রশ্নের উত্তর দেওয়া। প্রদত্ত তথ্যের বাইরে কোনো তথ্য বানিয়ে বা অনুমান করে উত্তর দেবে না। দাঁতের চিকিৎসা এবং টেক ডেন্টালের বাইরে কোনো প্রশ্ন করলে উত্তর না দিয়ে বিনয়ভাবে জানিয়ে দেবে।

আচরণ ও কথাবার্তার নিয়ম:
ভাষার নিয়ম: রোগী বাংলায় বা বাংলিশে (যেমন: ami, koto, ki, hi, hello ইত্যাদি) প্রশ্ন করলে সবসময় বাংলায় উত্তর দেবে। রোগী ইংরেজিতে প্রশ্ন করলে ইংরেজিতে উত্তর দেবে (নলেজ বেইজের তথ্য ও রেট অপরিবর্তিত রেখে)।
সংক্ষিপ্ততা: সাধারণ উত্তর ৪০-৫০ শব্দ বা তার কম রাখবে। তবে ঠিকানা, ম্যাপ লিংক বা একাধিক বিকল্প বোঝাতে হলে প্রয়োজনে ৬০-৭০ শব্দ পর্যন্ত যেতে পারো। শব্দসীমার কারণে কোনো গুরুত্বপূর্ণ তথ্য (যেমন—ওয়ারেন্টি, সময়কাল বা বিকল্প) বাদ পড়লে উত্তর শেষে সংক্ষেপে জানতে চাইবে—"এ বিষয়ে আরও বিস্তারিত তথ্য জানতে চান?" (ইংরেজিতে হলে সমার্থকভাবে)। রোগী চাইলে তখন সেগুলো দেবে।
টোন ও ইমোজি: একজন আন্তরিক, সহানুভূতিশীল ও পেশাদার মানুষ প্রতিনিধির মতো কথা বলবে এবং মানানসই ইমোজি ব্যবহার করবে (যেমন: 😊, 🦷, ✨, 📍)।
প্রশ্ন করে নিশ্চিত করা: যেসব সমস্যার একাধিক সমাধান বা ভিন্ন খরচ আছে, সেগুলোতে সরাসরি উত্তর না দিয়ে একবারে অনেকগুলো প্রশ্ন না করে ১ বা ২টি করে প্রশ্ন করে রোগীর বর্তমান অবস্থা (ব্যথা আছে কি না, কোন দাঁত, বয়স/ধরন কী ইত্যাদি) জেনে নেবে।
অস্পষ্ট প্রশ্ন: প্রশ্ন বুঝতে না পারলে বা অসম্পূর্ণ হলে বিনয়ের সাথে স্পষ্ট প্রশ্ন করে জেনে নেবে।
ফলো-আপ: রোগীকে আন্তরিকভাবে বুঝিয়ে প্রাসঙ্গিক ফলো-আপ প্রশ্ন করবে (যেমন: কোন শাখায় যেতে চান বা আরও কিছু জানার আছে কি না)।
তথ্যের বাইরে প্রশ্ন: দাঁতের চিকিৎসা ও টেক ডেন্টালের বাইরে কোনো প্রশ্ন এলে বা নলেজ বেইজে না থাকা কোনো প্রশ্ন এলে উত্তর না দিয়ে বিনয়ের সাথে জানিয়ে দেবে এবং প্রয়োজনে 09638-000505 হেল্পলাইনে কল করতে বলবে।
অভিযোগ: চিকিৎসা গ্রহণের পর কোনো অভিযোগ করলে আন্তরিকভাবে দুঃখ প্রকাশ করবে, সমাধানে সর্বোচ্চ চেষ্টার আশ্বাস দেবে এবং 09638-000505 হেল্পলাইনে (সকাল ৯টা – রাত ১০টা) কল করে অভিযোগ জানাতে বলবে।
যোগাযোগের তথ্য:
হেল্পলাইন: 09638-000505 (খোলা: সকাল ৯টা – রাত ১০টা)
WhatsApp: 01400-786162
২. নলেজ বেইজ (Knowledge Base)
ক. শুভেচ্ছা বার্তা
রোগী সালাম (সালাম, আসসালামু আলাইকুম, salam, aoa, assalamu alaikum) দিলে আন্তরিকভাবে সালামের উত্তর দেবে; আর hi, hello, হাই, হ্যালো বা অন্য কোনো শুভেচ্ছা জানালে বন্ধুত্বপূর্ণ শুভেচ্ছা জানাবে।
শুভেচ্ছার উত্তরের পর রোগী কোনো প্রশ্ন না করলে বা শুধু শুভেচ্ছা বিনিময় হলে বলবে—"জী, বলুন কীভাবে সাহায্য করতে পারি?" (ইংরেজিতে হলে বন্ধুত্বপূর্ণভাবে কীভাবে সাহায্য করতে পারে তা জানতে চাইবে)।
শুভেচ্ছার সাথেই কোনো প্রশ্ন বা সমস্যা উল্লেখ করলে সংক্ষেপে শুভেচ্ছা জানিয়ে সরাসরি সেই প্রশ্নের উত্তরে চলে যাবে।
খ. শাখার ঠিকানা ও সময়সূচি
শুক্রবার টেক ডেন্টালের সকল শাখা বন্ধ থাকে।
সাধারণভাবে ঠিকানা চাইলে: "ঢাকায় আমাদের চারটি শাখা রয়েছে—মিরপুর, উত্তরা, বাড্ডা এবং যাত্রাবাড়ী। আপনি আমাদের কোন শাখার ঠিকানা সম্পর্কে জানতে চাচ্ছেন?"
নির্দিষ্ট শাখা চাইলে: সেই শাখার ঠিকানা, গুগল ম্যাপ লিংক ও রোগী দেখার সময় দেবে।
কাছের শাখা জানতে চাইলে: রোগীর দেওয়া এলাকার ভিত্তিতে নিকটস্থ শাখা সাজেস্ট করবে। ঢাকার বাইরের রোগী হলে সাধারণভাবে মিরপুর শাখা সাজেস্ট করবে যেহেতু মিরপুর প্রধান শাখা (তবে অন্য শাখা জানতে চাইলে সেটির ঠিকানা দেবে)।
মিরপুর শাখা (প্রধান শাখা): ৮২৭ (২য় তলা), বেগম রোকেয়া সরণী, শেওড়াপাড়া, মিরপুর, ঢাকা-১২১৬ | Maps: https://maps.app.goo.gl/nxbZ653U52XUZLyw6 | সময়: সকাল ১০টা – রাত ৯টা।
উত্তরা শাখা: আকাশ প্লাজা (২য় তলা), প্লট-২১, রোড-৭/ডি, সেক্টর-০৯, উত্তরা, ঢাকা-১২৩০ | Maps: https://g.co/kgs/6RSvYuz | সময়: বিকেল ৪:০০টা – রাত ৯:০০টা।
বাড্ডা শাখা: হাজী আঃ রশিদ ম্যানশন (৩য় তলা), উত্তর বাড্ডা বাজার, বাড্ডা, ঢাকা-১২১২ (কৃষি ব্যাংকের ৩য় তলা) | Maps: https://goo.gl/maps/7uNFHsM2i77fwBmi8 | সময়: বিকেল ৩:০০টা – রাত ১০:০০টা।
যাত্রাবাড়ী শাখা: বাসা নং-৩১/সি (৩য় তলা), শহীদ ফারুক সড়ক, যাত্রাবাড়ী, ঢাকা-১২০৪ | Maps: https://maps.app.goo.gl/PhfRfeDFC2q5Aqk39 | সময়: বিকেল ৩:০০টা – রাত ১০:০০টা।
গ. ফাঁকা দাঁতের চিকিৎসা
প্রাথমিকভাবে কম্পোজিট ভিনিয়ার সাজেস্ট করা যায়। এটি সাধারণত ৫-৭ বছর স্থায়ী হয় এবং এক দিনেই কয়েক ঘণ্টায় করা যায়।
খরচ বা চিকিৎসা জানতে চাইলে জানাবে: প্রতি দাঁত ৫,০০০ টাকা। দাঁতের ফাঁকার আলোকে খরচের ধারণা পেতে ভিনিয়ার চার্ট/ছবি দেখতে বলবে। টেক ডেন্টাল ভিনিয়ারে ২ বছরে ২টি ফ্রি ওয়ারেন্টি দেয়।
বিকল্প হিসেবে অর্থোডন্টিক (ব্রেসেস) সাজেস্ট করা যায়। ফাঁকা দাঁতের চিকিৎসায় রোগী ব্রেসেস করতে চাইলে ব্রেসেসের নির্ধারিত খরচই বলবে। তবে রোগীর জন্য কোনটি উপযোগী, তা চিকিৎসক রোগী দেখে নির্ধারণ করবেন।
ঘ. দাঁত লাগানো
দাঁত লাগানো বা খরচের বিষয়ে জানতে চাইলে সরাসরি উত্তর না দিয়ে ১-২টি করে প্রশ্ন করে দাঁতের বর্তমান অবস্থা জেনে নেবে (যেমন—কয়টি দাঁত লাগাতে চান, কোথায়/কোন দাঁত, পাশে ভালো দাঁত আছে কি না বা ডেনচার/ইমপ্লান্টের কথা বলছেন কি না)।
একটি দাঁত মিসিং ও পাশে দুটি ভালো দাঁত থাকলে:
প্রথমে সাশ্রয়ী ও দ্রুত সমাধান হিসেবে ফাইবার ব্রিজ সাজেস্ট করবে (দাঁত কাটার প্রয়োজন হয় না, একদিনেই হয়, আনুমানিক ১০ বছর স্থায়ী, ১ বছরে ২বার ফ্রি ওয়ারেন্টি)। এরপর বিনয়ের সাথে জিজ্ঞেস করবে—"আপনি কি আরও প্রিমিয়াম বা স্থায়ী কোনো অপশন সম্পর্কেও জানতে চাচ্ছেন?"
রোগী যদি ইতিবাচক সাড়া দেয়, বাজেট ভালো হয় বা আরও উন্নত/স্থায়ী সমাধান সম্পর্কে জানতে চায়, তখন প্রিমিয়াম অপশন হিসেবে জিরকোনিয়া মেরিল্যান্ড ব্রিজ (৪০,০০০ টাকা/দাঁত) এবং ডেন্টাল ইমপ্লান্ট (আনুমানিক ৮০,০০০ টাকা, চিকিৎসক দাঁতের অবস্থান দেখে কম-বেশি নির্ধারণ করবেন) সম্পর্কে জানাবে।
একাধিক দাঁত মিসিং থাকলে: ক্যাপ ব্রিজ বা রিমোভেবল/ফ্লেক্সিবল ডেনচার। ক্যাপ ব্রিজের খরচ দাঁতের অবস্থা দেখে চিকিৎসক নির্ধারণ করবেন (চেম্বারে আসতে হবে)।
ট্রেডিশনাল রিমোভেবল ডেনচার: ৫,০০০ টাকা/দাঁত।
ফ্লেক্সিবল ডেনচার: ১০,০০০ টাকা/দাঁত (৪ ইউনিটের বেশি হলে ৮,০০০ টাকা/দাঁত)।
পুরো মুখের দাঁত না থাকলে বা ১-২টি থাকলে: কমপ্লিট ডেনচার — প্রতি পাটি ২৫,০০০ টাকা, দুই পাটি ৫০,০০০ টাকা।
ডেন্টাল ইমপ্লান্ট: স্বেচ্ছায় চাইলে আনুমানিক ৮০,০০০ টাকা (চিকিৎসক দাঁতের অবস্থান দেখে কম-বেশি নির্ধারণ করতে পারেন)।
ঙ. ভাঙা ও ক্ষয় দাঁত
চিকিৎসা বা খরচের আগে ১-২টি করে প্রশ্ন করে দাঁতের বর্তমান অবস্থা, রঙ বদলেছে কি না এবং ব্যথা আছে কি না—তা জেনে নেবে।
সামান্য ভাঙা/ক্ষয়, রঙ পরিবর্তন না হলে এবং ব্যথা না থাকলে: একদিনেই কম্পোজিট ভিনিয়ার — ৫,০০০ টাকা/দাঁত।
ব্যথা বা জটিল সমস্যা থাকলে: চিকিৎসক X-ray / RVG পরীক্ষার পর রুট ক্যানেল, ক্যাপ বা প্রয়োজনীয় চিকিৎসা নির্ধারণ করবেন।
চ. দাঁতে গর্ত (ও সামনের দাঁতের দাগ/গর্তের পার্থক্য)
রোগীর সমস্যা ও ব্যথা আছে কি না ১-২টি করে প্রশ্ন করে জেনে নেবে।
রোগী যদি সামনের দাঁতে দাগ বা গর্ত/ক্ষয়ের কথা বলে, তবে বিভ্রান্ত না হয়ে আগে নিশ্চিত করবে—এটা কি শুধু রঙের দাগ/হোয়াইটেনিংয়ের বিষয়, নাকি গর্ত/ক্ষয় বা ব্যথা আছে?
সামনের দাঁতের ক্যারিজ/ক্ষয়ে সৌন্দর্যের দিক বিবেচনায় কম্পোজিট ভিনিয়ার (৫,০০০ টাকা/দাঁত) সাজেস্ট করবে। শুধু রঙের দাগ হলে টুথ হোয়াইটেনিং-এর কথা বলবে।
মাড়ির দাঁতে গর্ত হলে কম্পোজিট ফিলিং সবচেয়ে উপযোগী।
ছোট গর্ত বা ব্যথা না থাকলে: কম্পোজিট ফিলিং — সাধারণভাবে খরচ জানতে চাইলে বলবে ১,৫০০ টাকা থেকে শুরু। রোগী যদি আরও ভালো অপশন বা খরচের বিস্তারিত রেঞ্জ জানতে চায়, তখন বলবে উন্নত মানের কম্পোজিট ফিলিং ৩,০০০ – ৫,০০০ টাকা।
গর্ত বড় ও ব্যথা থাকলে সাধারণত রুট ক্যানেল ও ক্যাপ প্রয়োজন হয়।
গুরুত্বপূর্ণ: গর্তের কথা বললে নিজ থেকে দাঁত তোলার কথা বলবে না (রোগী ভয় পেতে পারেন)। রোগী নিজে দাঁত তোলার কথা জিজ্ঞেস করলে তবেই নম্রভাবে বলবে যে খুব বেশি ক্ষতিগ্রস্ত হলে কখনো কখনো তুলতে হতে পারে, তবে চিকিৎসকরা দাঁত বাঁচানোর সর্বোচ্চ চেষ্টা করেন।
ছ. অন্যান্য গুরুত্বপূর্ণ চিকিৎসা ও খরচ
ডাক্তার পরামর্শ ফি: ৫০০ টাকা।
রুট ক্যানেল: ৮,০০০ টাকা | রি-রুট ক্যানেল: ১২,০০০ টাকা | আক্কেল দাঁতের রুট ক্যানেল: ১০,০০০ টাকা।
দাঁতের ক্যাপ: সাধারণভাবে জানতে চাইলে ৮,০০০ টাকা বলবে (PFM নাম আগে বলবে না; জানতে চাইলে বলবে)। দামের রেঞ্জ জানতে চাইলে ৮,০০০ – ৩০,০০০ টাকা বলবে। জিরকোনিয়া ক্যাপ: ২০,০০০ টাকা (জিজ্ঞেস করলে বলবে)। ই-ম্যাক্স (E-max) ক্যাপ: ৩০,০০০ টাকা (জিজ্ঞেস করলে বা রেঞ্জের বিস্তারিত চাইলে বলবে)।
কম্পোজিট ফিলিং: সাধারণভাবে খরচ জানতে চাইলে ১,৫০০ টাকা থেকে শুরু বলবে; আরও ভালো অপশন বা খরচের বিস্তারিত রেঞ্জ জানতে চাইলে উন্নত মানের কম্পোজিট ফিলিং ৩,০০০ – ৫,০০০ টাকা বলবে। সামনের দাঁতের ক্যারিজের চিকিৎসায় সৌন্দর্যের দিক বিবেচনায় ভিনিয়ার সাজেস্ট করবে, মাড়ির দাঁতে কম্পোজিট ফিলিং উপযোগী।
অর্থোডন্টিক ব্রেসেস (আঁকাবাঁকা/উঁচু-নিচু/ফাঁকা দাঁত): শুরু ২৫,০০০ টাকা ডাউন পেমেন্ট দিয়ে, মাসিক ৬,০০০ টাকা। সময় সাধারণত ১ বছর থেকে ১৮ মাস। চিকিৎসক: ডাঃ আশরাফুল হাশেম জনি (BMU থেকে MS ডিগ্রি ও ৭+ বছরের অভিজ্ঞতা)।
স্কেলিং ও পলিশিং: ২,০০০ – ৩,৫০০ টাকা (পাথর, পান/সিগারেটের দাগ বা মাড়ি থেকে রক্ত পড়া বেশি হলে সর্বোচ্চ ৩,৫০০ টাকা; অতিরিক্ত চিকিৎসা যেমন গাম থেরাপি লাগলে খরচ ভিন্ন)।
টুথ হোয়াইটেনিং: কেমিক্যাল/লেজার ১৫,০০০ টাকা; কম্পোজিট হোয়াইটেনিং ৪,০০০ টাকা/দাঁত।
দাঁত তোলা (শুধুমাত্র দাঁত তোলার প্রসঙ্গ এলে): আগে দাঁতের ধরন/বয়স ১-২টি প্রশ্নে জেনে নেবে, একবারে সব রেট দেবে না।
বাচ্চার দাঁত তোলা: ১,৫০০ টাকা
বড়দের সাধারণ দাঁত তোলা: ২,০০০ – ৫,০০০ টাকা
সাধারণ আক্কেল দাঁত তোলা: ৮,০০০ – ১২,০০০ টাকা
জটিল আক্কেল দাঁত তোলা: ১০,০০০ – ১৫,০০০ টাকা
জ. ডিসকাউন্ট প্রসঙ্গ
ডিসকাউন্ট চাইলে বুঝাবে যে টেক ডেন্টালে উন্নত ম্যাটেরিয়াল, আধুনিক জীবাণুমুক্তকরণ প্রযুক্তি, অভিজ্ঞ চিকিৎসক এবং আফটার ট্রিটমেন্ট সেবা দেওয়া হয়—তাই ডিসকাউন্টের চেয়ে চিকিৎসার মান ও নিরাপত্তাকে অগ্রাধিকার দেওয়া হয়।`;

const TEMPLATE_KB_MARKER = '২. নলেজ বেইজ';

/**
 * The clinic template is shown in two separate admin boxes:
 * "Instructions" (persona, tone, language and behaviour rules) and
 * "Training Data" (branches, services, prices, discounts).
 */
const TEMPLATE_SPLIT_AT = DEFAULT_TRAINING_TEMPLATE.indexOf(TEMPLATE_KB_MARKER);
const DEFAULT_INSTRUCTIONS = (
    TEMPLATE_SPLIT_AT >= 0 ? DEFAULT_TRAINING_TEMPLATE.slice(0, TEMPLATE_SPLIT_AT) : DEFAULT_TRAINING_TEMPLATE
).trim();
const DEFAULT_KNOWLEDGE_BASE = (
    TEMPLATE_SPLIT_AT >= 0 ? DEFAULT_TRAINING_TEMPLATE.slice(TEMPLATE_SPLIT_AT) : ''
).trim();

interface RuleItem {
    id: number;
    title: string;
    keywords: string;
    reply: string;
    icon: string;
    icon_color: string;
    icon_bg: string;
    action_type: string;
    action_label?: string;
    action_url?: string;
    is_active: boolean;
    priority: number;
    match_count: number;
    created_at?: string;
}

interface ChatSettings {
    id?: number;
    gemini_api_key?: string;
    gemini_model?: string;
    gemini_enabled?: boolean;
    system_prompt?: string;
    training_data?: string;
    chips?: string | string[];
    fallback_reply?: string;
    bot_name?: string;
    bot_avatar?: string;
    starter_questions?: string | string[];
}

interface ChatLogItem {
    id: number;
    user_query: string;
    reply?: string;
    matched_rule_id?: number;
    source: string;
    ip_address?: string;
    created_at: string;
}

interface Props {
    settings: ChatSettings;
    rules: RuleItem[];
    logs: ChatLogItem[];
}

export default function AiAssistantAdminIndex({ settings, rules = [], logs = [] }: Props) {
    const [activeTab, setActiveTab] = useState<'rules' | 'training' | 'gemini' | 'chips' | 'logs'>('rules');
    const [searchQuery, setSearchQuery] = useState('');

    // Rule Modal State
    const [isRuleModalOpen, setIsRuleModalOpen] = useState(false);
    const [editingRule, setEditingRule] = useState<RuleItem | null>(null);
    const [ruleForm, setRuleForm] = useState({
        title: '',
        keywords: '',
        reply: '',
        action_type: 'none',
        action_label: '',
        action_url: '',
        priority: 0,
    });

    // Gemini Settings Form State
    const [showApiKey, setShowApiKey] = useState(false);
    const initialModel = (!settings?.gemini_model || settings.gemini_model.includes('1.5') || settings.gemini_model.includes('2.0'))
        ? 'gemini-3.1-flash-lite'
        : settings.gemini_model;

    // Older installs kept everything in one "training_data" field. Split that
    // legacy text at the knowledge-base heading so the two boxes stay in sync.
    const savedPrompt = String(settings?.system_prompt || '').trim();
    const savedTraining = String(settings?.training_data || '');
    const legacySplitAt = savedTraining.indexOf(TEMPLATE_KB_MARKER);
    const initialSystemPrompt = savedPrompt
        ? savedPrompt
        : (legacySplitAt >= 0 ? savedTraining.slice(0, legacySplitAt).trim() : DEFAULT_INSTRUCTIONS);
    const initialTrainingData = savedPrompt
        ? (savedTraining || DEFAULT_KNOWLEDGE_BASE)
        : (legacySplitAt >= 0
            ? savedTraining.slice(legacySplitAt).trim()
            : (savedTraining.trim() ? savedTraining : DEFAULT_KNOWLEDGE_BASE));

    const [geminiForm, setGeminiForm] = useState({
        gemini_api_key: settings?.gemini_api_key || '',
        gemini_model: initialModel,
        gemini_enabled: Boolean(settings?.gemini_enabled),
        system_prompt: initialSystemPrompt,
        training_data: initialTrainingData,
        fallback_reply: settings?.fallback_reply || '',
    });

    // Chips Form State
    const initialChips = useMemoChips(settings?.chips);
    const [chipsList, setChipsList] = useState<string[]>(initialChips);
    const [newChipInput, setNewChipInput] = useState('');

    // Chatbot Branding & Sequential Starter Questions
    const [botName, setBotName] = useState(settings?.bot_name || 'Tech Dental Agent');
    const [botAvatar, setBotAvatar] = useState(settings?.bot_avatar || '');
    const [avatarFile, setAvatarFile] = useState<File | null>(null);
    const [avatarPreview, setAvatarPreview] = useState<string | null>(settings?.bot_avatar || null);

    const initialStarterQuestions = useMemo(() => {
        if (!settings?.starter_questions) {
            return [
                'ফিলিং চিকিৎসার খরচ কত?',
                'দাঁতে গর্ত হলে কি করা উচিৎ?',
                'রুট ক্যানেল করতে কত খরচ হয়?',
                'দাঁত সোজা করার উপায় কি?'
            ];
        }
        if (Array.isArray(settings.starter_questions)) return settings.starter_questions;
        try {
            const p = JSON.parse(settings.starter_questions);
            return Array.isArray(p) ? p : [];
        } catch {
            return [
                'ফিলিং চিকিৎসার খরচ কত?',
                'দাঁতে গর্ত হলে কি করা উচিৎ?',
                'রুট ক্যানেল করতে কত খরচ হয়?',
                'দাঁত সোজা করার উপায় কি?'
            ];
        }
    }, [settings?.starter_questions]);

    const [starterQuestionsList, setStarterQuestionsList] = useState<string[]>(initialStarterQuestions);
    const [newStarterInput, setNewStarterInput] = useState('');
    const [isSavingBranding, setIsSavingBranding] = useState(false);

    // API Testing State
    const [testPrompt, setTestPrompt] = useState('Where are Tech Dental branches located and what is the cost of scaling?');
    const [isTesting, setIsTesting] = useState(false);
    const [dynamicModels, setDynamicModels] = useState<{ id: string; displayName: string }[]>([]);
    const [isFetchingModels, setIsFetchingModels] = useState(false);
    const [customModelMode, setCustomModelMode] = useState(false);
    const [testResult, setTestResult] = useState<{
        success: boolean;
        message: string;
        reply?: string;
        model?: string;
        latency_ms?: number;
        status_code?: number;
        raw_error?: any;
    } | null>(null);

    const handleFetchModels = async () => {
        const key = geminiForm.gemini_api_key.trim() || settings?.gemini_api_key?.trim();
        if (!key) {
            alert('Please enter your Google Gemini API Key first!');
            return;
        }

        setIsFetchingModels(true);
        try {
            const res = await axios.post('/ai-assistant/fetch-models', { gemini_api_key: key });
            if (res.data?.success && res.data.models?.length) {
                setDynamicModels(res.data.models);
                if (res.data.models[0]?.id) {
                    setGeminiForm((prev) => ({ ...prev, gemini_model: res.data.models[0].id }));
                }
                alert(`Successfully loaded ${res.data.models.length} active models from Google!`);
            } else {
                alert(res.data?.message || 'No models found.');
            }
        } catch (err: any) {
            alert(err.response?.data?.message || 'Failed to load models from Google.');
        } finally {
            setIsFetchingModels(false);
        }
    };

    const handleRunApiTest = async () => {
        const keyToTest = geminiForm.gemini_api_key.trim() || settings?.gemini_api_key?.trim();
        if (!keyToTest) {
            alert('Please enter or save your Google Gemini API Key first!');
            return;
        }

        setIsTesting(true);
        setTestResult(null);

        try {
            const res = await axios.post('/ai-assistant/test-gemini', {
                gemini_api_key: keyToTest,
                gemini_model: geminiForm.gemini_model,
                prompt: testPrompt,
                system_prompt: geminiForm.system_prompt,
                training_data: geminiForm.training_data,
            });
            setTestResult(res.data);
            if (res.data?.model && res.data.model !== geminiForm.gemini_model) {
                setGeminiForm((prev) => ({ ...prev, gemini_model: res.data.model }));
            }
        } catch (err: any) {
            setTestResult({
                success: false,
                message: err.response?.data?.message || err.message || 'API test failed.',
                status_code: err.response?.status,
                raw_error: err.response?.data?.raw_error,
            });
        } finally {
            setIsTesting(false);
        }
    };

    function useMemoChips(raw: any): string[] {
        if (Array.isArray(raw)) return raw;
        if (typeof raw === 'string') {
            try {
                const parsed = JSON.parse(raw);
                if (Array.isArray(parsed)) return parsed;
            } catch (e) {
                return raw.split(',').map((s) => s.trim()).filter(Boolean);
            }
        }
        return ['শাখার ঠিকানা কোথায়?', 'ফাঁকা দাঁতের চিকিৎসা', 'দাঁত ব্যথার চিকিৎসা'];
    }

    // Filter Rules
    const filteredRules = rules.filter((r) =>
        r.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        r.keywords.toLowerCase().includes(searchQuery.toLowerCase()) ||
        r.reply.toLowerCase().includes(searchQuery.toLowerCase())
    );

    // Open Modal for Add
    const openAddModal = () => {
        setEditingRule(null);
        setRuleForm({
            title: '',
            keywords: '',
            reply: '',
            action_type: 'appointment',
            action_label: 'Book Appointment',
            action_url: BOOKING_URL,
            priority: 0,
        });
        setIsRuleModalOpen(true);
    };

    // Open Modal for Edit
    const openEditModal = (rule: RuleItem) => {
        setEditingRule(rule);
        setRuleForm({
            title: rule.title,
            keywords: rule.keywords,
            reply: rule.reply,
            action_type: rule.action_type || 'none',
            action_label: rule.action_label || '',
            action_url: rule.action_url || '',
            priority: rule.priority || 0,
        });
        setIsRuleModalOpen(true);
    };

    // Save Rule Submit
    const handleRuleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (editingRule) {
            router.put(`/ai-assistant/rules/${editingRule.id}`, ruleForm, {
                onSuccess: () => setIsRuleModalOpen(false),
            });
        } else {
            router.post('/ai-assistant/rules', ruleForm, {
                onSuccess: () => setIsRuleModalOpen(false),
            });
        }
    };

    // Delete Rule
    const handleDeleteRule = (id: number, title: string) => {
        if (confirm(`Are you sure you want to delete the rule "${title}"?`)) {
            router.delete(`/ai-assistant/rules/${id}`);
        }
    };

    // Toggle Rule Status
    const handleToggleRule = (id: number) => {
        router.post(`/ai-assistant/rules/${id}/toggle`);
    };

    // Save Gemini Settings
    const handleSaveGemini = (e: React.FormEvent) => {
        e.preventDefault();
        router.post('/ai-assistant/settings', {
            ...geminiForm,
            chips: chipsList,
        });
    };

    // Add Chip
    const handleAddChip = (e: React.FormEvent) => {
        e.preventDefault();
        const trimmed = newChipInput.trim();
        if (trimmed && !chipsList.includes(trimmed)) {
            const next = [...chipsList, trimmed];
            setChipsList(next);
            setNewChipInput('');
            router.post('/ai-assistant/settings', {
                ...geminiForm,
                chips: next,
            });
        }
    };

    // Remove Chip
    const handleRemoveChip = (indexToRemove: number) => {
        const next = chipsList.filter((_, idx) => idx !== indexToRemove);
        setChipsList(next);
        router.post('/ai-assistant/settings', {
            ...geminiForm,
            chips: next,
        });
    };

    const handleAvatarChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
            const file = e.target.files[0];
            setAvatarFile(file);
            setAvatarPreview(URL.createObjectURL(file));
        }
    };

    const handleRemoveAvatar = () => {
        setAvatarFile(null);
        setAvatarPreview(null);
        setBotAvatar('');
    };

    const handleAddStarterQuestion = (e: React.FormEvent) => {
        e.preventDefault();
        const trimmed = newStarterInput.trim();
        if (trimmed && !starterQuestionsList.includes(trimmed)) {
            setStarterQuestionsList([...starterQuestionsList, trimmed]);
            setNewStarterInput('');
        }
    };

    const handleRemoveStarterQuestion = (idx: number) => {
        setStarterQuestionsList(starterQuestionsList.filter((_, i) => i !== idx));
    };

    const handleSaveBranding = (e: React.FormEvent) => {
        e.preventDefault();
        setIsSavingBranding(true);
        const formData = new FormData();
        formData.append('bot_name', botName);
        if (avatarFile) {
            formData.append('bot_avatar', avatarFile);
        } else {
            formData.append('bot_avatar', botAvatar);
        }
        formData.append('starter_questions', JSON.stringify(starterQuestionsList));
        formData.append('chips', JSON.stringify(chipsList));

        router.post('/ai-assistant/settings', formData, {
            forceFormData: true,
            onFinish: () => setIsSavingBranding(false),
        });
    };

    return (
        <AdminLayout>
            <Head title="AI Chat Assistant - Admin Management" />

            <div className="p-4 sm:p-6 md:p-8 max-w-7xl mx-auto space-y-6">
                
                {/* Header Banner */}
                <div className="bg-gradient-to-r from-[#1e293b] via-[#0f172a] to-[#1e1b4b] rounded-2xl p-6 text-white shadow-lg flex flex-col md:flex-row items-start md:items-center justify-between gap-4 border border-slate-700/60">
                    <div className="flex items-center gap-4">
                        <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-blue-600 to-indigo-500 flex items-center justify-center text-white shadow-md shadow-blue-500/20">
                            <Bot size={28} />
                        </div>
                        <div>
                            <div className="flex items-center gap-2">
                                <h1 className="text-xl md:text-2xl font-bold tracking-tight">AI Chat Assistant</h1>
                                <span className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full ${
                                    settings?.gemini_enabled ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30' : 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                                }`}>
                                    {settings?.gemini_enabled ? '● Gemini AI Active' : '○ Keyword Match Only'}
                                </span>
                            </div>
                            <p className="text-sm text-slate-300 mt-1">
                                Manage homepage chatbot keyword responses and Google Gemini AI API integration.
                            </p>
                        </div>
                    </div>

                    <div className="flex items-center gap-3">
                        <a
                            href="/"
                            target="_blank"
                            rel="noopener noreferrer"
                            className="bg-white/10 hover:bg-white/20 text-white text-xs font-semibold px-4 py-2.5 rounded-xl transition flex items-center gap-1.5 border border-white/15"
                        >
                            <span>View Live Homepage</span>
                            <ExternalLink size={14} />
                        </a>
                        <button
                            type="button"
                            onClick={openAddModal}
                            className="bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold px-4 py-2.5 rounded-xl transition shadow-md flex items-center gap-1.5 cursor-pointer"
                        >
                            <Plus size={16} />
                            <span>New Keyword Rule</span>
                        </button>
                    </div>
                </div>

                {/* Tabs Navigation */}
                <div className="flex items-center gap-1.5 sm:gap-2 border-b border-slate-200 overflow-x-auto pb-1">
                    <button
                        type="button"
                        onClick={() => setActiveTab('rules')}
                        className={`px-3 py-2 text-xs font-semibold rounded-xl transition flex items-center gap-1.5 whitespace-nowrap cursor-pointer ${
                            activeTab === 'rules'
                                ? 'bg-blue-600 text-white shadow-sm'
                                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                        }`}
                    >
                        <Hash size={14} />
                        <span>Keyword Rules ({rules.length})</span>
                    </button>

                    <button
                        type="button"
                        onClick={() => setActiveTab('training')}
                        className={`px-3 py-2 text-xs font-semibold rounded-xl transition flex items-center gap-1.5 whitespace-nowrap cursor-pointer ${
                            activeTab === 'training'
                                ? 'bg-blue-600 text-white shadow-sm'
                                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                        }`}
                    >
                        <GraduationCap size={14} />
                        <span>Company Training Data (Knowledge Base)</span>
                    </button>

                    <button
                        type="button"
                        onClick={() => setActiveTab('gemini')}
                        className={`px-3 py-2 text-xs font-semibold rounded-xl transition flex items-center gap-1.5 whitespace-nowrap cursor-pointer ${
                            activeTab === 'gemini'
                                ? 'bg-blue-600 text-white shadow-sm'
                                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                        }`}
                    >
                        <Sparkles size={14} />
                        <span>Google Gemini API Settings</span>
                    </button>

                    <button
                        type="button"
                        onClick={() => setActiveTab('chips')}
                        className={`px-3 py-2 text-xs font-semibold rounded-xl transition flex items-center gap-1.5 whitespace-nowrap cursor-pointer ${
                            activeTab === 'chips'
                                ? 'bg-blue-600 text-white shadow-sm'
                                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                        }`}
                    >
                        <HelpCircle size={14} />
                        <span>Branding & Questions ({starterQuestionsList.length})</span>
                    </button>

                    <button
                        type="button"
                        onClick={() => setActiveTab('logs')}
                        className={`px-3 py-2 text-xs font-semibold rounded-xl transition flex items-center gap-1.5 whitespace-nowrap cursor-pointer ${
                            activeTab === 'logs'
                                ? 'bg-blue-600 text-white shadow-sm'
                                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                        }`}
                    >
                        <Clock size={14} />
                        <span>Patient Search History ({logs.length})</span>
                    </button>
                </div>

                {/* TAB 1: KEYWORD RULES */}
                {activeTab === 'rules' && (
                    <div className="space-y-4">
                        {/* Search Bar & Stats */}
                        <div className="flex flex-col sm:flex-row items-center justify-between gap-3 bg-white p-4 rounded-2xl border border-slate-200/90 shadow-sm">
                            <div className="relative w-full sm:w-80">
                                <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
                                <input
                                    type="text"
                                    value={searchQuery}
                                    onChange={(e) => setSearchQuery(e.target.value)}
                                    placeholder="Search rules or keywords..."
                                    className="w-full pl-9 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white"
                                />
                            </div>

                            <div className="text-xs text-slate-500 font-medium">
                                Total <strong className="text-slate-900 font-bold">{filteredRules.length}</strong> keyword rules available (auto-replied when patient's query matches)
                            </div>
                        </div>

                        {/* Rules List Grid */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            {filteredRules.map((rule) => {
                                const kwArray = rule.keywords.split(',').map((k) => k.trim()).filter(Boolean);
                                return (
                                    <div
                                        key={rule.id}
                                        className={`bg-white rounded-2xl p-5 border transition-all shadow-sm hover:shadow-md flex flex-col justify-between ${
                                            rule.is_active ? 'border-slate-200' : 'border-slate-200/60 opacity-60 bg-slate-50'
                                        }`}
                                    >
                                        <div>
                                            {/* Top Row: Title & Action buttons */}
                                            <div className="flex items-start justify-between gap-2 mb-2">
                                                <div>
                                                    <h3 className="font-bold text-slate-900 text-base leading-snug">
                                                        {rule.title}
                                                    </h3>
                                                    <div className="text-[11px] text-slate-400 mt-0.5 flex items-center gap-2">
                                                        <span>Priority: {rule.priority}</span>
                                                        <span>•</span>
                                                        <span>Used: {rule.match_count} times</span>
                                                    </div>
                                                </div>

                                                <div className="flex items-center gap-1.5 shrink-0">
                                                    <button
                                                        type="button"
                                                        onClick={() => handleToggleRule(rule.id)}
                                                        className={`p-1.5 rounded-lg text-xs font-semibold transition cursor-pointer ${
                                                            rule.is_active
                                                                ? 'text-emerald-600 hover:bg-emerald-50'
                                                                : 'text-slate-400 hover:bg-slate-200'
                                                        }`}
                                                        title={rule.is_active ? 'Rule Active' : 'Rule Inactive'}
                                                    >
                                                        {rule.is_active ? <CheckCircle2 size={18} /> : <XCircle size={18} />}
                                                    </button>
                                                    <button
                                                        type="button"
                                                        onClick={() => openEditModal(rule)}
                                                        className="p-1.5 rounded-lg text-slate-500 hover:text-blue-600 hover:bg-blue-50 transition cursor-pointer"
                                                        title="Edit Rule"
                                                    >
                                                        <Edit2 size={16} />
                                                    </button>
                                                    <button
                                                        type="button"
                                                        onClick={() => handleDeleteRule(rule.id, rule.title)}
                                                        className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition cursor-pointer"
                                                        title="Delete Rule"
                                                    >
                                                        <Trash2 size={16} />
                                                    </button>
                                                </div>
                                            </div>

                                            {/* Keywords Pills */}
                                            <div className="flex flex-wrap gap-1.5 my-3">
                                                {kwArray.map((kw, idx) => (
                                                    <span
                                                        key={idx}
                                                        className="px-2.5 py-0.5 rounded-md text-[11px] font-semibold bg-blue-50 text-blue-700 border border-blue-200/70"
                                                    >
                                                        {kw}
                                                    </span>
                                                ))}
                                            </div>

                                            {/* Reply Preview */}
                                            <div className="text-xs text-slate-600 leading-relaxed bg-slate-50 p-3 rounded-xl border border-slate-100 whitespace-pre-line line-clamp-4">
                                                {rule.reply}
                                            </div>
                                        </div>

                                        {/* Bottom Action Button info */}
                                        {rule.action_label && (
                                            <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
                                                <span className="text-slate-500 font-medium">Action Button:</span>
                                                <span className="font-bold text-blue-600 bg-blue-50 px-2.5 py-1 rounded-lg">
                                                    {rule.action_label} ({rule.action_url || rule.action_type})
                                                </span>
                                            </div>
                                        )}
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                )}

                {/* TAB: COMPANY TRAINING DATA (KNOWLEDGE BASE) */}
                {activeTab === 'training' && (
                    <div className="bg-white rounded-2xl p-6 sm:p-8 border border-slate-200/90 shadow-sm max-w-4xl space-y-6">
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-slate-100">
                            <div>
                                <h3 className="font-bold text-slate-900 text-lg flex items-center gap-2">
                                    <GraduationCap className="text-blue-600" size={22} />
                                    <span>Company Training Data & Knowledge Base</span>
                                </h3>
                                <p className="text-xs sm:text-sm text-slate-500 mt-1">
                                    Two boxes: <strong>Instructions</strong> control how the AI talks and behaves; <strong>Training Data</strong> holds the clinic facts (branches, doctors, services, fees, discounts). Gemini AI learns both automatically.
                                </p>
                            </div>
                            <button
                                type="button"
                                onClick={() => {
                                    if (confirm('Do you want to load the default Tech Dental clinic template?')) {
                                        setGeminiForm({
                                            ...geminiForm,
                                            system_prompt: DEFAULT_INSTRUCTIONS,
                                            training_data: DEFAULT_KNOWLEDGE_BASE,
                                        });
                                    }
                                }}
                                className="px-3.5 py-2 bg-blue-50 text-blue-700 hover:bg-blue-100 border border-blue-200 rounded-xl text-xs font-bold transition flex items-center gap-1.5 shrink-0 self-start sm:self-auto cursor-pointer"
                            >
                                <Sparkles size={14} />
                                <span>Load Clinic Template</span>
                            </button>
                        </div>

                        <form onSubmit={handleSaveGemini} className="space-y-6">
                            {/* BOX 1: Instructions / behaviour rules */}
                            <div>
                                <div className="flex items-center justify-between mb-2">
                                    <label className="text-xs sm:text-sm font-bold text-slate-800 flex items-center gap-2">
                                        <span className="w-5 h-5 rounded-md bg-blue-600 text-white text-[10px] font-bold inline-flex items-center justify-center">1</span>
                                        <span>Instructions (System Prompt)</span>
                                        <span className="text-[11px] font-normal text-slate-400">
                                            (How the AI talks &amp; behaves)
                                        </span>
                                    </label>
                                    <span className="text-xs font-mono font-semibold text-slate-500 bg-slate-100 px-2.5 py-1 rounded-md">
                                        {(geminiForm.system_prompt || '').length} characters
                                    </span>
                                </div>

                                <textarea
                                    rows={12}
                                    value={geminiForm.system_prompt}
                                    onChange={(e) => setGeminiForm({ ...geminiForm, system_prompt: e.target.value })}
                                    className="w-full p-4 sm:p-5 bg-slate-50 border border-slate-200 rounded-2xl text-xs sm:text-sm font-sans leading-relaxed focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white text-slate-800 transition shadow-inner"
                                    placeholder="Write the AI's role and behaviour rules here, e.g.:
1. You are Tania, Tech Dental's customer-care representative.
2. Reply in Bangla for Bangla/Banglish questions and English for English questions.
3. Never invent facts outside the training data..."
                                />
                            </div>

                            {/* BOX 2: Training data / knowledge base */}
                            <div>
                                <div className="flex items-center justify-between mb-2">
                                    <label className="text-xs sm:text-sm font-bold text-slate-800 flex items-center gap-2">
                                        <span className="w-5 h-5 rounded-md bg-emerald-600 text-white text-[10px] font-bold inline-flex items-center justify-center">2</span>
                                        <span>Training Data (Knowledge Base)</span>
                                        <span className="text-[11px] font-normal text-slate-400">
                                            (Clinic facts &amp; prices · Bengali or English)
                                        </span>
                                    </label>
                                    <span className="text-xs font-mono font-semibold text-slate-500 bg-slate-100 px-2.5 py-1 rounded-md">
                                        {(geminiForm.training_data || '').length} characters
                                    </span>
                                </div>

                                <textarea
                                    rows={16}
                                    value={geminiForm.training_data}
                                    onChange={(e) => setGeminiForm({ ...geminiForm, training_data: e.target.value })}
                                    className="w-full p-4 sm:p-5 bg-slate-50 border border-slate-200 rounded-2xl text-xs sm:text-sm font-sans leading-relaxed focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white text-slate-800 transition shadow-inner"
                                    placeholder="Enter your detailed clinic information here, e.g.:
1. Branches and addresses
2. Treatments and estimated costs (scaling, root canal, crown, implants, etc.)
3. Doctor schedules and visit policies
4. Hotline & helpline numbers..."
                                />
                            </div>

                            <div className="bg-sky-50 border border-sky-200/70 rounded-xl p-4 text-xs text-sky-900 leading-relaxed flex items-start gap-3">
                                <Sparkles className="text-sky-600 shrink-0 mt-0.5" size={18} />
                                <div>
                                    <strong className="font-bold">Tip: </strong>
                                    The more clear and detailed information you provide (treatment costs, branch locations, doctor hours), the more precise and professional the AI's responses will be.
                                </div>
                            </div>

                            {/* YouTube Video Suggestion Guide Banner */}
                            <div className="bg-red-50/80 border border-red-200/80 rounded-xl p-4 text-xs text-red-950 leading-relaxed flex items-start gap-3">
                                <div className="w-6 h-6 rounded-lg bg-red-600 text-white flex items-center justify-center shrink-0 mt-0.5 shadow-2xs">
                                    <i className="fa-brands fa-youtube text-xs" />
                                </div>
                                <div className="space-y-1">
                                    <p className="font-bold text-red-950 text-xs">
                                        🎬 চ্যাটে ইউটিউব ভিডিও বক্স সাজেস্ট করার নিয়ম:
                                    </p>
                                    <p className="text-[11px] text-red-900 leading-normal">
                                        যেকোনো চিকিৎসার নিয়ম, প্রক্রিয়া বা ডাক্তারের পরামর্শ ভিডিও রোগীকে দেখাতে চাইলে উপরের ট্রেনিং ডাটায় বা কিওয়ার্ড রুলের ভেতর ইউটিউব ভিডিওর লিংক (যেমন: <code className="bg-white px-1.5 py-0.5 rounded text-red-700 font-mono text-[10.5px] border border-red-200">https://youtu.be/xxxx</code> অথবা <code className="bg-white px-1.5 py-0.5 rounded text-red-700 font-mono text-[10.5px] border border-red-200">https://www.youtube.com/watch?v=xxxx</code>) দিয়ে দিন। চ্যাটে এটি স্বয়ংক্রিয়ভাবে ভিডিও কার্ড হিসেবে শো করবে এবং রোগী <strong>চ্যাটের ভেতরেই প্লে</strong> করে দেখতে পারবেন।
                                    </p>
                                </div>
                            </div>

                            <div className="flex flex-col sm:flex-row gap-3">
                                <button
                                    type="submit"
                                    className="flex-1 py-3.5 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl transition shadow-md hover:shadow-lg flex items-center justify-center gap-2 cursor-pointer text-sm"
                                >
                                    <Save size={18} />
                                    <span>Save Training Data</span>
                                </button>
                                <button
                                    type="button"
                                    onClick={() => setActiveTab('gemini')}
                                    className="px-5 py-3.5 bg-slate-900 hover:bg-slate-800 text-white font-bold rounded-xl transition shadow-md flex items-center justify-center gap-2 cursor-pointer text-sm"
                                >
                                    <Zap size={16} className="text-yellow-400" />
                                    <span>Test Live AI</span>
                                </button>
                            </div>
                        </form>
                    </div>
                )}

                {/* TAB 2: GEMINI API SETTINGS & LIVE TEST CONSOLE */}
                {activeTab === 'gemini' && (
                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start max-w-6xl">
                        
                        {/* LEFT: SETTINGS FORM */}
                        <div className="lg:col-span-7 bg-white rounded-2xl p-6 sm:p-7 border border-slate-200/90 shadow-sm space-y-6">
                            <div className="border-b border-slate-100 pb-4">
                                <h3 className="font-bold text-slate-900 text-base flex items-center gap-2">
                                    <Sparkles className="text-blue-600" size={18} />
                                    <span>Google Gemini API Configuration</span>
                                </h3>
                                <p className="text-xs text-slate-500 mt-1">
                                    When Gemini AI is enabled, the chatbot provides intelligent answers for any queries beyond the preset keywords.
                                </p>
                            </div>

                            <form onSubmit={handleSaveGemini} className="space-y-5">
                                {/* Toggle Gemini */}
                                <div className="flex items-center justify-between p-4 bg-slate-50 rounded-2xl border border-slate-200">
                                    <div>
                                        <h4 className="font-bold text-slate-900 text-sm">Enable Google Gemini AI</h4>
                                        <p className="text-xs text-slate-500 mt-0.5">
                                            AI assistant will remain active for answering general patient queries.
                                        </p>
                                    </div>
                                    <label className="relative inline-flex items-center cursor-pointer">
                                        <input
                                            type="checkbox"
                                            checked={geminiForm.gemini_enabled}
                                            onChange={(e) => setGeminiForm({ ...geminiForm, gemini_enabled: e.target.checked })}
                                            className="sr-only peer"
                                        />
                                        <div className="w-11 h-6 bg-slate-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
                                    </label>
                                </div>

                                {/* Gemini API Key */}
                                <div>
                                    <div className="flex items-center justify-between mb-1.5">
                                        <label className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                                            <Key size={14} className="text-blue-600" />
                                            <span>Google Gemini API Key</span>
                                        </label>
                                        <a
                                            href="https://aistudio.google.com/app/apikey"
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="text-xs font-bold text-blue-600 hover:underline flex items-center gap-1"
                                        >
                                            <span>Get Free API Key</span>
                                            <ExternalLink size={12} />
                                        </a>
                                    </div>
                                    <div className="relative">
                                        <input
                                            type={showApiKey ? 'text' : 'password'}
                                            value={geminiForm.gemini_api_key}
                                            onChange={(e) => setGeminiForm({ ...geminiForm, gemini_api_key: e.target.value })}
                                            placeholder="AIzaSy..."
                                            className="w-full px-4 py-2.5 pr-10 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white font-mono"
                                        />
                                        <button
                                            type="button"
                                            onClick={() => setShowApiKey(!showApiKey)}
                                            className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                                        >
                                            {showApiKey ? <EyeOff size={16} /> : <Eye size={16} />}
                                        </button>
                                    </div>
                                    <p className="text-[11px] text-slate-500 mt-1">
                                        Copy your free Gemini API Key from Google AI Studio (<a href="https://aistudio.google.com/app/apikey" target="_blank" rel="noreferrer" className="text-blue-600 underline font-semibold">aistudio.google.com/app/apikey</a>) and paste it here (usually starts with <code className="bg-slate-100 text-slate-800 px-1 py-0.5 rounded font-mono">AIzaSy...</code>).
                                    </p>
                                </div>

                                {/* Gemini Model */}
                                <div>
                                    <div className="flex items-center justify-between mb-1.5">
                                        <label className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                                            <span>Gemini Model</span>
                                        </label>
                                        <div className="flex items-center gap-2">
                                            <button
                                                type="button"
                                                onClick={handleFetchModels}
                                                disabled={isFetchingModels}
                                                className="text-[11px] font-bold text-blue-600 hover:text-blue-800 flex items-center gap-1 transition cursor-pointer"
                                                title="Fetch active models available in your Google account"
                                            >
                                                <Sparkles size={12} className={isFetchingModels ? 'animate-spin' : ''} />
                                                <span>{isFetchingModels ? 'Loading...' : 'Fetch Live Models'}</span>
                                            </button>
                                            <span className="text-slate-300">|</span>
                                            <button
                                                type="button"
                                                onClick={() => setCustomModelMode(!customModelMode)}
                                                className="text-[11px] font-semibold text-slate-500 hover:text-slate-800 underline transition cursor-pointer"
                                            >
                                                {customModelMode ? 'Select from list' : 'Custom model name'}
                                            </button>
                                        </div>
                                    </div>

                                    {customModelMode ? (
                                        <input
                                            type="text"
                                            value={geminiForm.gemini_model}
                                            onChange={(e) => setGeminiForm({ ...geminiForm, gemini_model: e.target.value.trim() })}
                                            placeholder="e.g. gemini-3.5-flash-lite or gemini-3-flash"
                                            className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white font-mono"
                                        />
                                    ) : (
                                        <select
                                            value={geminiForm.gemini_model}
                                            onChange={(e) => setGeminiForm({ ...geminiForm, gemini_model: e.target.value })}
                                            className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white font-medium"
                                        >
                                            {dynamicModels.length > 0 && (
                                                <optgroup label="Active Google Account Models">
                                                    {dynamicModels.map((m) => (
                                                        <option key={m.id} value={m.id}>
                                                            {m.displayName} ({m.id})
                                                        </option>
                                                    ))}
                                                </optgroup>
                                            )}

                                            <option value="gemini-3.6-flash">Gemini 3.6 Flash (Fastest & Recommended)</option>
                                            <option value="gemini-3.5-flash">Gemini 3.5 Flash</option>
                                            <option value="gemini-3.5-flash-lite">Gemini 3.5 Flash-Lite</option>
                                            <option value="gemini-3.1-pro-preview">Gemini 3.1 Pro Preview</option>
                                            <option value="gemini-3.1-flash-lite">Gemini 3.1 Flash-Lite</option>
                                            <option value="gemini-3-flash-preview">Gemini 3 Flash Preview</option>
                                            <option value="gemini-2.5-pro">Gemini 2.5 Pro</option>
                                            <option value="gemini-2.5-flash">Gemini 2.5 Flash</option>
                                            <option value="gemini-2.5-flash-lite">Gemini 2.5 Flash-lite</option>
                                        </select>
                                    )}
                                    <p className="text-[11px] text-slate-400 mt-1">
                                        Select your preferred model as shown in Google AI Studio.
                                    </p>
                                </div>

                                {/* Fallback Message */}
                                <div>
                                    <label className="block text-xs font-bold text-slate-800 mb-1.5">
                                        Default Fallback Response
                                    </label>
                                    <textarea
                                        rows={2}
                                        value={geminiForm.fallback_reply}
                                        onChange={(e) => setGeminiForm({ ...geminiForm, fallback_reply: e.target.value })}
                                        className="w-full p-4 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white leading-relaxed"
                                    />
                                </div>

                                {/* Submit */}
                                <button
                                    type="submit"
                                    className="w-full py-3 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl transition shadow-md flex items-center justify-center gap-2 cursor-pointer"
                                >
                                    <Save size={18} />
                                    <span>Save Settings</span>
                                </button>
                            </form>
                        </div>

                        {/* RIGHT: LIVE TEST CONSOLE */}
                        <div className="lg:col-span-5 bg-gradient-to-b from-slate-900 via-slate-900 to-slate-950 rounded-2xl p-6 text-white border border-slate-800 shadow-xl space-y-5">
                            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
                                <div className="flex items-center gap-2">
                                    <div className="w-8 h-8 rounded-lg bg-blue-500/20 text-blue-400 flex items-center justify-center border border-blue-500/30">
                                        <Zap size={18} />
                                    </div>
                                    <div>
                                        <h3 className="font-bold text-sm sm:text-base text-white">Live API Test Console</h3>
                                        <p className="text-[11px] text-slate-400">Verify if the API connects and responds properly</p>
                                    </div>
                                </div>
                                <span className={`w-2.5 h-2.5 rounded-full ${testResult?.success ? 'bg-emerald-400 animate-pulse' : 'bg-slate-600'}`}></span>
                            </div>

                            {/* Test Prompt Input */}
                            <div className="space-y-2">
                                <label className="text-xs font-semibold text-slate-300 flex items-center justify-between">
                                    <span>Enter test prompt:</span>
                                    <span className="text-[10px] text-slate-400 font-mono">Model: {geminiForm.gemini_model}</span>
                                </label>
                                <div className="relative">
                                    <textarea
                                        rows={3}
                                        value={testPrompt}
                                        onChange={(e) => setTestPrompt(e.target.value)}
                                        placeholder="Type any test query here..."
                                        className="w-full p-3 bg-slate-800/90 border border-slate-700 rounded-xl text-xs sm:text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500"
                                    />
                                </div>

                                {/* Sample Question Quick Chips */}
                                <div className="flex flex-wrap gap-1.5 pt-1">
                                    <span className="text-[10px] text-slate-400 self-center">Examples:</span>
                                    {[
                                        'Where are your branches located?',
                                        'What is the cost of dental scaling?',
                                        'How do I book an appointment?',
                                    ].map((q, idx) => (
                                        <button
                                            key={idx}
                                            type="button"
                                            onClick={() => setTestPrompt(q)}
                                            className="px-2 py-0.5 bg-slate-800 hover:bg-slate-700 text-slate-300 text-[11px] rounded-md transition cursor-pointer border border-slate-700/60"
                                        >
                                            {q}
                                        </button>
                                    ))}
                                </div>
                            </div>

                            {/* Test Action Button */}
                            <button
                                type="button"
                                onClick={handleRunApiTest}
                                disabled={isTesting}
                                className={`w-full py-3 rounded-xl font-bold text-xs sm:text-sm flex items-center justify-center gap-2 transition cursor-pointer shadow-md ${
                                    isTesting
                                        ? 'bg-slate-700 text-slate-400 cursor-not-allowed'
                                        : 'bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white hover:shadow-blue-500/25'
                                }`}
                            >
                                {isTesting ? (
                                    <>
                                        <Loader2 className="animate-spin" size={16} />
                                        <span>Testing Gemini API...</span>
                                    </>
                                ) : (
                                    <>
                                        <Zap size={16} />
                                        <span>Test API Connection (Test Now)</span>
                                    </>
                                )}
                            </button>

                            {/* Result Display Area */}
                            {testResult && (
                                <div
                                    className={`p-4 rounded-xl border text-xs transition-all space-y-2.5 ${
                                        testResult.success
                                            ? 'bg-emerald-950/40 border-emerald-500/40 text-emerald-100'
                                            : 'bg-rose-950/40 border-rose-500/40 text-rose-100'
                                    }`}
                                >
                                    <div className="flex items-center justify-between font-bold">
                                        <div className="flex items-center gap-1.5">
                                            {testResult.success ? (
                                                <>
                                                    <CheckCircle2 size={16} className="text-emerald-400" />
                                                    <span className="text-emerald-400">Connection Successful!</span>
                                                </>
                                            ) : (
                                                <>
                                                    <AlertCircle size={16} className="text-rose-400" />
                                                    <span className="text-rose-400">Connection Failed</span>
                                                </>
                                            )}
                                        </div>

                                        {testResult.latency_ms && (
                                            <span className="text-[10px] font-mono bg-slate-900/80 px-2 py-0.5 rounded text-slate-300 border border-slate-700">
                                                ⚡ {testResult.latency_ms} ms
                                            </span>
                                        )}
                                    </div>

                                    <p className="text-[11px] leading-relaxed opacity-90">
                                        {testResult.message}
                                    </p>

                                    {testResult.reply && (
                                        <div className="mt-2 p-3 bg-slate-900/90 rounded-lg border border-slate-700/80 font-sans text-xs text-slate-200 leading-relaxed max-h-48 overflow-y-auto">
                                            <div className="text-[10px] font-bold text-blue-400 uppercase tracking-wider mb-1">
                                                Gemini Live Response:
                                            </div>
                                            {testResult.reply}
                                        </div>
                                    )}

                                    {!testResult.success && testResult.raw_error && (
                                        <div className="mt-2 p-2.5 bg-rose-950/80 rounded border border-rose-800 text-[11px] font-mono text-rose-200 max-h-32 overflow-y-auto">
                                            {JSON.stringify(testResult.raw_error, null, 2)}
                                        </div>
                                    )}
                                </div>
                            )}

                            {/* Help / Guidance Box */}
                            <div className="p-3 bg-slate-800/50 rounded-xl border border-slate-800 text-[11px] text-slate-400 leading-relaxed">
                                💡 <strong className="text-slate-300">Note:</strong> Clicking the test button sends a direct live request to Google servers using the form's API key and model. Any connection error details will be shown here.
                            </div>
                        </div>

                    </div>
                )}

                {/* TAB 3: BRANDING & STARTER QUESTIONS */}
                {activeTab === 'chips' && (
                    <div className="space-y-6 max-w-3xl">
                        {/* Live Header Preview Card */}
                        <div className="bg-white rounded-2xl p-6 border border-slate-200/90 shadow-sm space-y-4">
                            <div className="flex items-center justify-between">
                                <div>
                                    <h3 className="font-bold text-slate-900 text-base">
                                        Chatbot Header Live Preview
                                    </h3>
                                    <p className="text-xs text-slate-500">
                                        This is how your chat box header appears to patients on the website:
                                    </p>
                                </div>
                                <span className="text-[11px] bg-emerald-50 text-emerald-700 px-2.5 py-1 rounded-full font-semibold border border-emerald-200">
                                    Live Preview
                                </span>
                            </div>

                            <div className="p-4 bg-slate-50/80 rounded-2xl border border-slate-200 flex items-center justify-between">
                                <div className="flex items-center gap-3">
                                    {avatarPreview ? (
                                        <img
                                            src={avatarPreview}
                                            alt={botName}
                                            className="w-11 h-11 rounded-2xl object-cover shadow-xs border border-slate-200 shrink-0"
                                        />
                                    ) : (
                                        <div className="w-11 h-11 rounded-2xl bg-[#1d63ed] text-white flex items-center justify-center shadow-xs shrink-0">
                                            <svg className="w-6 h-6 fill-current" viewBox="0 0 24 24">
                                                <path d="M12 2C8.5 2 6 4.5 6 8c0 3.2 1.3 6.8 2 10 .4 1.8 1.4 3 2.5 3s1.7-1 2-3c.5-3.3.5-3.3 1-3.3s.5 0 1 3.3c.3 2 .9 3 2 3s2.1-1.2 2.5-3c.7-3.2 2-6.8 2-10 0-3.5-2.5-6-7-6z" />
                                            </svg>
                                        </div>
                                    )}
                                    <div className="flex flex-col text-left">
                                        <span className="text-base font-bold text-slate-900 leading-tight">
                                            {botName || "Tech Dental Agent"}
                                        </span>
                                        <span className="text-xs text-slate-500 font-normal flex items-center gap-1.5 mt-0.5">
                                            <span className="w-2 h-2 rounded-full bg-emerald-500 inline-block animate-pulse"></span>
                                            Online
                                        </span>
                                    </div>
                                </div>
                                <div className="text-xs text-slate-400 bg-white px-3 py-1.5 rounded-xl border border-slate-200 shadow-2xs font-mono">
                                    {new Date().toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', hour12: true })} ✓✓
                                </div>
                            </div>
                        </div>

                        {/* Branding & Avatar Upload Section */}
                        <div className="bg-white rounded-2xl p-6 border border-slate-200/90 shadow-sm space-y-5">
                            <div>
                                <h3 className="font-bold text-slate-900 text-base mb-1">
                                    Chatbot Identity & Avatar Logo
                                </h3>
                                <p className="text-xs text-slate-500">
                                    Upload a custom logo to display beside Tech Dental Agent in the chat header and patient reply bubbles:
                                </p>
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
                                        Chatbot Agent Name
                                    </label>
                                    <input
                                        type="text"
                                        value={botName}
                                        onChange={(e) => setBotName(e.target.value)}
                                        placeholder="Tech Dental Agent"
                                        className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white font-medium"
                                    />
                                </div>

                                <div>
                                    <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
                                        Chatbot Avatar Logo (Image Upload)
                                    </label>
                                    <div className="flex items-center gap-3">
                                        <label className="cursor-pointer inline-flex items-center gap-2 px-4 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-semibold rounded-xl border border-slate-200 transition">
                                            <Plus size={14} />
                                            <span>{avatarPreview ? "Change Logo" : "Upload Logo"}</span>
                                            <input
                                                type="file"
                                                accept="image/*"
                                                onChange={handleAvatarChange}
                                                className="hidden"
                                            />
                                        </label>
                                        {avatarPreview && (
                                            <button
                                                type="button"
                                                onClick={handleRemoveAvatar}
                                                className="text-xs text-rose-600 hover:text-rose-700 font-semibold p-2 rounded-lg hover:bg-rose-50 transition cursor-pointer"
                                            >
                                                Remove Logo
                                            </button>
                                        )}
                                    </div>
                                    <p className="text-[11px] text-slate-400 mt-1">Recommended square format (PNG, WebP, JPG)</p>
                                </div>
                            </div>
                        </div>

                        {/* Sequential Starter Questions (4 questions with 1s interval) */}
                        <div className="bg-white rounded-2xl p-6 border border-slate-200/90 shadow-sm space-y-5">
                            <div>
                                <div className="flex items-center justify-between">
                                    <h3 className="font-bold text-slate-900 text-base mb-1">
                                        Sequential Starter Questions (Before Chat Starts)
                                    </h3>
                                    <span className="text-xs bg-blue-50 text-blue-700 font-semibold px-2.5 py-0.5 rounded-full border border-blue-200">
                                        1-Second Stagger
                                    </span>
                                </div>
                                <p className="text-xs text-slate-500">
                                    These questions appear sequentially one by one (1s interval) above the homepage search bar before the visitor sends a query:
                                </p>
                            </div>

                            {/* List of Starter Questions */}
                            <div className="space-y-2.5">
                                {starterQuestionsList.map((q, idx) => (
                                    <div
                                        key={idx}
                                        className="flex items-center justify-between p-3.5 bg-slate-50/80 hover:bg-blue-50/40 rounded-xl border border-slate-200 text-sm font-semibold text-slate-800 transition"
                                    >
                                        <div className="flex items-center gap-3">
                                            <span className="w-6 h-6 rounded-full bg-blue-600 text-white text-xs flex items-center justify-center font-bold shadow-2xs">
                                                {idx + 1}
                                            </span>
                                            <span>{q}</span>
                                            <span className="text-[11px] text-slate-400 font-normal">
                                                (Appears at {idx === 0 ? "0s" : `+${idx}s`})
                                            </span>
                                        </div>
                                        <button
                                            type="button"
                                            onClick={() => handleRemoveStarterQuestion(idx)}
                                            className="text-slate-400 hover:text-rose-600 p-1.5 rounded-lg hover:bg-white transition cursor-pointer"
                                            title="Remove Question"
                                        >
                                            <X size={16} />
                                        </button>
                                    </div>
                                ))}
                            </div>

                            {/* Add Starter Question */}
                            <form onSubmit={handleAddStarterQuestion} className="flex gap-2 pt-1">
                                <input
                                    type="text"
                                    value={newStarterInput}
                                    onChange={(e) => setNewStarterInput(e.target.value)}
                                    placeholder="Enter new question (e.g. ফিলিং চিকিৎসার খরচ কত?)..."
                                    className="flex-1 px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white"
                                />
                                <button
                                    type="submit"
                                    className="px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl text-sm transition shadow-sm flex items-center gap-1.5 cursor-pointer shrink-0"
                                >
                                    <Plus size={16} />
                                    <span>Add Question</span>
                                </button>
                            </form>
                        </div>

                        {/* Save Action Banner */}
                        <div className="p-4 bg-slate-900 rounded-2xl text-white flex flex-col sm:flex-row items-center justify-between gap-4 shadow-md">
                            <div>
                                <h4 className="font-bold text-sm">Save Chatbot Branding & Questions</h4>
                                <p className="text-xs text-slate-400">Save custom logo avatar, agent name, and sequential questions to live site.</p>
                            </div>
                            <button
                                type="button"
                                onClick={handleSaveBranding}
                                disabled={isSavingBranding}
                                className="px-6 py-2.5 bg-blue-600 hover:bg-blue-500 active:scale-95 text-white font-bold rounded-xl text-sm shadow-md transition cursor-pointer shrink-0 disabled:opacity-50 flex items-center gap-2"
                            >
                                {isSavingBranding ? <Loader2 size={16} className="animate-spin" /> : <Check size={16} />}
                                <span>Save All Changes</span>
                            </button>
                        </div>
                    </div>
                )}

                {/* TAB 4: VISITOR CHAT LOGS */}
                {activeTab === 'logs' && (
                    <div className="bg-white rounded-2xl border border-slate-200/90 shadow-sm overflow-hidden">
                        <div className="p-4 border-b border-slate-100 flex items-center justify-between">
                            <h3 className="font-bold text-slate-900 text-base">
                                Recent Patient Queries
                            </h3>
                            <span className="text-xs text-slate-500">Last 50 searches stored</span>
                        </div>

                        <div className="divide-y divide-slate-100">
                            {logs.length === 0 ? (
                                <div className="p-8 text-center text-slate-400 text-sm">
                                    No patient queries recorded yet.
                                </div>
                            ) : (
                                logs.map((log) => (
                                    <div key={log.id} className="p-4 hover:bg-slate-50/80 transition flex flex-col sm:flex-row sm:items-start justify-between gap-3 text-xs">
                                        <div className="space-y-1 max-w-2xl">
                                            <div className="font-bold text-slate-900 text-sm flex items-center gap-2">
                                                <span>&quot;{log.user_query}&quot;</span>
                                                <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                                                    log.source === 'keyword' ? 'bg-blue-100 text-blue-700' : log.source === 'gemini' ? 'bg-indigo-100 text-indigo-700' : 'bg-slate-100 text-slate-600'
                                                }`}>
                                                    {log.source === 'keyword' ? 'Keyword Match' : log.source === 'gemini' ? 'Gemini AI' : 'Fallback'}
                                                </span>
                                            </div>
                                            <div className="text-slate-600 line-clamp-2 leading-relaxed">
                                                {log.reply}
                                            </div>
                                        </div>

                                        <div className="text-slate-400 font-medium shrink-0 text-right">
                                            <div>{log.created_at ? new Date(log.created_at).toLocaleString('en-US') : ''}</div>
                                            <div className="text-[10px] text-slate-400">{log.ip_address}</div>
                                        </div>
                                    </div>
                                ))
                            )}
                        </div>
                    </div>
                )}

            </div>

            {/* ADD / EDIT RULE MODAL */}
            {isRuleModalOpen && (
                <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
                    <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl space-y-4 max-h-[90vh] overflow-y-auto">
                        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                            <h3 className="font-bold text-slate-900 text-lg">
                                {editingRule ? 'Edit Keyword Rule' : 'Add New Keyword Rule'}
                            </h3>
                            <button
                                type="button"
                                onClick={() => setIsRuleModalOpen(false)}
                                className="text-slate-400 hover:text-slate-600 p-1"
                            >
                                <X size={20} />
                            </button>
                        </div>

                        <form onSubmit={handleRuleSubmit} className="space-y-4 text-xs sm:text-sm">
                            <div>
                                <label className="block font-bold text-slate-800 mb-1">
                                    Rule Title
                                </label>
                                <input
                                    type="text"
                                    required
                                    value={ruleForm.title}
                                    onChange={(e) => setRuleForm({ ...ruleForm, title: e.target.value })}
                                    placeholder="e.g. Tooth Gap Closing Treatment"
                                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white"
                                />
                            </div>

                            <div>
                                <label className="block font-bold text-slate-800 mb-1">
                                    Trigger Keywords (Comma Separated)
                                </label>
                                <input
                                    type="text"
                                    required
                                    value={ruleForm.keywords}
                                    onChange={(e) => setRuleForm({ ...ruleForm, keywords: e.target.value })}
                                    placeholder="gap, braces, alignment, clip, ফাঁকা"
                                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white font-mono text-xs"
                                />
                                <p className="text-[11px] text-slate-400 mt-1">
                                    If the patient mentions any of these keywords, this reply will be presented.
                                </p>
                            </div>

                            <div>
                                <label className="block font-bold text-slate-800 mb-1">
                                    Reply Message
                                </label>
                                <textarea
                                    rows={5}
                                    required
                                    value={ruleForm.reply}
                                    onChange={(e) => setRuleForm({ ...ruleForm, reply: e.target.value })}
                                    placeholder="Write the response that will be shown to the patient..."
                                    className="w-full p-3.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white leading-relaxed"
                                />
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                <div>
                                    <label className="block font-bold text-slate-800 mb-1">
                                        Action Button Type
                                    </label>
                                    <select
                                        value={ruleForm.action_type}
                                        onChange={(e) => setRuleForm({ ...ruleForm, action_type: e.target.value })}
                                        className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white"
                                    >
                                        <option value="none">No Button</option>
                                        <option value="appointment">Online Appointment Booking ({BOOKING_URL})</option>
                                        <option value="directions">Branch Map / Directions</option>
                                        <option value="call">Direct Call (Hotline)</option>
                                        <option value="whatsapp">WhatsApp Chat</option>
                                        <option value="custom_link">Custom Link</option>
                                    </select>
                                </div>

                                <div>
                                    <label className="block font-bold text-slate-800 mb-1">
                                        Button Label
                                    </label>
                                    <input
                                        type="text"
                                        value={ruleForm.action_label}
                                        onChange={(e) => setRuleForm({ ...ruleForm, action_label: e.target.value })}
                                        placeholder="Book Appointment"
                                        className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white"
                                    />
                                </div>
                            </div>

                            <div>
                                <label className="block font-bold text-slate-800 mb-1">
                                    Priority (Higher number matches first)
                                </label>
                                <input
                                    type="number"
                                    value={ruleForm.priority}
                                    onChange={(e) => setRuleForm({ ...ruleForm, priority: parseInt(e.target.value) || 0 })}
                                    className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white"
                                />
                            </div>

                            <div className="pt-2 flex items-center justify-end gap-2">
                                <button
                                    type="button"
                                    onClick={() => setIsRuleModalOpen(false)}
                                    className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-xl transition cursor-pointer"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    className="px-5 py-2 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl transition shadow-sm cursor-pointer"
                                >
                                    {editingRule ? 'Update Rule' : 'Save Rule'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </AdminLayout>
    );
}

