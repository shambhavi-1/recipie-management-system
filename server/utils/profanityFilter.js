/**
 * Simple profanity filter for content moderation. 
 * Real-world apps would use a more comprehensive library or external API.
 */

const forbiddenWords = [
  'abuse', 'spam', 'scam', 'offensive', 'vulgar', 'hate', 
  'f***', 's***', 'bitch', 'asshole', 'bastard', 'crap',
  'idiot', 'stupid', 'racist', 'kill', 'suicide'
];

const containsProfanity = (text) => {
  if (!text) return false;
  const lowercase = text.toLowerCase();
  return forbiddenWords.some(word => {
    const escapedWord = word.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    return new RegExp(`\\b${escapedWord}\\b`, 'i').test(lowercase);
  });
};

module.exports = { containsProfanity };
