export const generateSlug = (text) => {
  if (!text) return '';

  const map = {
    'অ': 'o', 'আ': 'a', 'ই': 'i', 'ঈ': 'i', 'উ': 'u', 'ঊ': 'u', 'ঋ': 'ri', 'এ': 'e', 'ঐ': 'oi', 'ও': 'o', 'ঔ': 'ou',
    'া': 'a', 'ি': 'i', 'ী': 'i', 'ু': 'u', 'ূ': 'u', 'ৃ': 'ri', 'ে': 'e', 'ৈ': 'oi', 'ো': 'o', 'ৌ': 'ou', '্': '',
    'ক': 'k', 'খ': 'kh', 'গ': 'g', 'ঘ': 'gh', 'ঙ': 'ng', 'চ': 'ch', 'ছ': 'chh', 'জ': 'j', 'ঝ': 'jh', 'ঞ': 'n',
    'ট': 't', 'ঠ': 'th', 'ড': 'd', 'ঢ': 'dh', 'ণ': 'n', 'ত': 't', 'থ': 'th', 'দ': 'd', 'ধ': 'dh', 'ন': 'n',
    'প': 'p', 'ফ': 'f', 'ব': 'b', 'ভ': 'bh', 'ম': 'm', 'য': 'y', 'র': 'r', 'ল': 'l', 'শ': 'sh', 'ষ': 'sh', 'স': 's', 'হ': 'h',
    'ড়': 'r', 'ঢ়': 'rh', 'য়': 'y', 'ৎ': 't', 'ং': 'ng', 'ঃ': '', 'ঁ': '',
    'ক্ষ': 'ksh', 'জ্ঞ': 'gy', 'ত্র': 'tr', 'শ্র': 'shr', 'স্ম': 'sm', 'ষ্ট': 'st', 'ঙ্ক': 'nk', 'ঞ্জ': 'nj', 
    'স্ত': 'st', 'স্থ': 'sth', 'প্ত': 'pt', 'ন্দ': 'nd', 'ম্ব': 'mb', 'চ্চ': 'chch', 'জ্জ': 'jj'
  };

  let processedText = text
    .replace(/স্মার্ট/g, 'smart')
    .replace(/শপ/g, 'shop')
    .replace(/ইলেকট্রনিক্স/g, 'electronics')
    .replace(/ফোন/g, 'phone')
    .replace(/ক্যাটাগরি/g, 'category')
      .replace(/ক্যাটেগরি/g, 'category')
    .replace(/এবং/g, 'and')
    .replace(/সহ/g, 'with');

  return processedText
    .toString()
    .toLowerCase()
    .trim()
    .split('')
    .map(char => map[char] || char)
    .join('')
    .replace(/[\u0980-\u09FF]/g, '')
    .replace(/\s+/g, '-')
    .replace(/[^\w\-]+/g, '')
    .replace(/\-\-+/g, '-');
};