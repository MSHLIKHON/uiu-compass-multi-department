import { html } from './lib/html.js';

export const firstRunCopy = {
  en: {
    steps: ['Program', 'Admission', 'Results'],
    titles: ['Which program are you in?', 'When did you join UIU?', 'Add your results'],
    descriptions: ['Choose the degree you’re working toward.', 'We’ll use this to find the right curriculum.', 'Paste your UCAM results or enter one course to see your overall GPA.'],
    next: 'Continue', back: 'Back', skip: 'Skip setup', import: 'Import from UCAM',
    manual: 'Add manually', sample: 'Try with sample data', yearError: 'Enter an admission year from 2015 to 2030.',
    sampleLabel: 'Sample workspace', sampleNote: 'You’re viewing example results.', exit: 'Exit sample'
  },
  bn: {
    steps: ['প্রোগ্রাম', 'ভর্তি', 'ফলাফল'],
    titles: ['তুমি কোন প্রোগ্রামে পড়ছ?', 'কোন ট্রাইমেস্টারে ভর্তি হয়েছিলে?', 'তোমার ফল যোগ করো'],
    descriptions: ['তোমার ডিগ্রি প্রোগ্রামটি বেছে নাও।', 'ভর্তির সময় অনুযায়ী তোমার কারিকুলাম খুঁজে দেব।', 'সিজিপিএ দেখতে UCAM থেকে ফল কপি করে পেস্ট করো, অথবা একটি কোর্সের গ্রেড লিখে শুরু করো।'],
    next: 'এগিয়ে যাও', back: 'পেছনে যাও', skip: 'এখন বাদ দাও', import: 'UCAM থেকে ফল যোগ করো',
    manual: 'নিজে লিখে যোগ করো', sample: 'নমুনা ফল দিয়ে দেখো', yearError: 'ভর্তির বছর ২০১৫ থেকে ২০৩০-এর মধ্যে দাও।',
    sampleLabel: 'নমুনা ফল', sampleNote: 'এখানে উদাহরণের ফল দেখানো হচ্ছে।', exit: 'নমুনা থেকে বের হও'
  }
};

export const glossary = {
  cgpa: ['Overall GPA (CGPA)', 'Your grade average across all graded courses, weighted by credits.', 'সিজিপিএ', 'এ পর্যন্ত সব গ্রেড পাওয়া কোর্সের গড়। বেশি ক্রেডিটের কোর্স গড়ে বেশি প্রভাব ফেলে।'],
  tgpa: ['Term GPA (TGPA)', 'Your credit-weighted grade average for a single trimester.', 'ট্রাইমেস্টারের GPA', 'একটি ট্রাইমেস্টারের গ্রেডের গড়। বেশি ক্রেডিটের কোর্স গড়ে বেশি প্রভাব ফেলে।'],
  corequisite: ['Take together (corequisite)', 'A course you need to complete earlier or take in the same trimester.', 'একসঙ্গে নেওয়ার কোর্স', 'যে কোর্সটি আগে শেষ করতে হবে অথবা একই ট্রাইমেস্টারে নিতে হবে।'],
  retake: ['Repeat a course (retake)', 'Take a course again. How the new grade counts depends on the repeat policy selected here.', 'কোর্স আবার নেওয়া (রিটেক)', 'একই কোর্স আবার নেওয়া। নতুন গ্রেড কীভাবে যোগ হবে, তা বেছে নেওয়া নিয়মের ওপর নির্ভর করে।'],
  nonGpa: ['Credit outside GPA', 'A course can count toward your degree without changing your GPA, such as a course marked S or waived.', 'GPA-তে ধরা হয় না এমন ক্রেডিট', 'S গ্রেড বা ছাড় পাওয়া কোর্সের ক্রেডিট ডিগ্রির হিসাবে যোগ হতে পারে, কিন্তু তাতে GPA বদলায় না।']
};

export function emptyState(title, detail, CTA, action, args = []) {
  return html`<div class="first-empty">
    <svg viewBox="0 0 88 64" width="88" height="64" fill="none" aria-hidden="true">
      <path d="M20 12h40l8 8v34H20z" fill="var(--paper-tint)" stroke="currentColor"/>
      <path d="M60 12v8h8M29 27h29M29 35h19M29 43h13M70 36v13m-6-6h12" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>
    </svg>
    <div><h3>${title}</h3><p>${detail}</p>
      <button type="button" class="first-primary" data-ui-click="${action}" data-ui-click-args="${JSON.stringify(args)}">${CTA}</button>
    </div></div>`;
}

export const entryStates = {
  dashboard: ['See your first CGPA', 'Add your UIU results to see your grade average and degree progress.', 'Import from UCAM', 'ChooseData', 'প্রথম সিজিপিএ দেখো', 'গ্রেডের গড় আর ডিগ্রির অগ্রগতি দেখতে UIU-এর ফল যোগ করো।', 'UCAM থেকে ফল যোগ করো'],
  record: ['Start your course record', 'Paste your results from UCAM or enter a course yourself.', 'Paste results', 'ucam-paste-input', 'কোর্সের ফল রাখা শুরু করো', 'UCAM থেকে ফল পেস্ট করো অথবা একটি কোর্সের ফল নিজে লিখে যোগ করো।', 'ফল পেস্ট করো'],
  curriculum: ['No matching courses', 'Clear your filters to see all courses in this curriculum.', 'Clear filters', '', 'কোনো কোর্স মেলেনি', 'এই কারিকুলামের সব কোর্স দেখতে ফিল্টার সরাও।', 'ফিল্টার সরাও'],
  advising: ['Your plan is empty', 'Find a course by code or name to start planning your next trimester.', 'Find a course', 'advising-search', 'এখনো কোর্স বাছাই করোনি', 'পরের ট্রাইমেস্টারের জন্য কোর্স কোড বা নাম দিয়ে খোঁজো।', 'কোর্স খোঁজো'],
  cgpa: ['Start with a grade', 'Add results for your real CGPA, or try a grade below to see a projection.', 'Add results', 'ChooseData', 'একটি গ্রেড দিয়ে শুরু করো', 'সিজিপিএ জানতে ফল যোগ করো। সম্ভাব্য ফল দেখতে নিচে গ্রেড দিয়ে হিসাব করো।', 'ফল যোগ করো'],
  retakes: ['No courses to compare', 'Add your grades to see which courses you can compare for a repeat.', 'Add results', 'ChooseData', 'তুলনা করার মতো কোর্স নেই', 'গ্রেড যোগ করলে কোন কোর্স আবার নেওয়ার হিসাব দেখতে পারবে, তা জানা যাবে।', 'ফল যোগ করো'],
  fees: ['Estimate your next bill', 'Enter the credits you plan to take. Your saved grades are optional here.', 'Enter credits', 'fee-reg-credits', 'পরের ট্রাইমেস্টারের খরচ দেখো', 'কত ক্রেডিট নিতে চাও তা লিখো। এই হিসাবের জন্য গ্রেড যোগ করার দরকার নেই।', 'ক্রেডিট লিখো'],
  graduation: ['What’s left for your degree?', 'Add your results to check completed credits and remaining requirements.', 'Add results', 'ChooseData', 'ডিগ্রি শেষ করতে কী বাকি?', 'কত ক্রেডিট শেষ হয়েছে আর কী বাকি, তা দেখতে ফল যোগ করো।', 'ফল যোগ করো'],
  exams: ['Build your exam schedule', 'Add a course to check its exam day and spot clashes.', 'Find a course', 'exam-search-input', 'পরীক্ষার রুটিন বানাও', 'পরীক্ষার দিন দেখতে আর একই সময়ে পরীক্ষা পড়ছে কি না জানতে কোর্স যোগ করো।', 'কোর্স খোঁজো'],
  tools: ['Start a cover page', 'Enter a course code and assignment title to fill the preview.', 'Enter a course code', 'cov-code', 'কভার পেজ বানাও', 'প্রিভিউ দেখতে কোর্স কোড আর অ্যাসাইনমেন্টের নাম লিখো।', 'কোর্স কোড লিখো'],
  reports: ['Your report starts with your results', 'Add course results to generate a progress summary.', 'Add results', 'ChooseData', 'ফল যোগ করলে রিপোর্ট তৈরি হবে', 'অগ্রগতির সারাংশ দেখতে কোর্সের ফল যোগ করো।', 'ফল যোগ করো'],
  settings: ['Have a backup already?', 'Restore a Compass JSON file to pick up where you left off.', 'Choose a backup file', 'restore-file', 'আগের ব্যাকআপ আছে?', 'আগের কাজ ফিরে পেতে Compass-এর JSON ব্যাকআপ ফাইল বেছে নাও।', 'ব্যাকআপ ফাইল বেছে নাও'],
  manual: ['New to Compass?', 'Start with your program and admission trimester, then add your results.', 'Open setup', 'setup', 'Compass প্রথমবার ব্যবহার করছ?', 'প্রোগ্রাম আর ভর্তির ট্রাইমেস্টার বেছে নিয়ে ফল যোগ করো।', 'সেটআপ খোলো']
};
