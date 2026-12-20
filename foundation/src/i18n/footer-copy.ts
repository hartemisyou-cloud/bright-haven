// Deliberately local: payment disclosures must not be rewritten by machine translation or old caches.
const paymentCopy: Record<string, string> = {
  en: "Read campaign stories and contact us with questions. Secure checkout · SSL encrypted.",
  pt: "Leia as histórias das campanhas e entre em contato se tiver dúvidas. Pagamento seguro · Criptografia SSL.",
  es: "Lee las historias de las campañas y contáctanos si tienes preguntas. Pago seguro · Cifrado SSL.",
  fr: "Lisez les histoires des campagnes et contactez-nous pour toute question. Paiement sécurisé · Chiffrement SSL.",
  de: "Lesen Sie die Kampagnengeschichten und kontaktieren Sie uns bei Fragen. Sicherer Checkout · SSL-verschlüsselt.",
  it: "Leggi le storie delle campagne e contattaci per domande. Pagamento sicuro · Crittografia SSL.",
  nl: "Lees de campagneverhalen en neem contact op bij vragen. Veilig afrekenen · SSL-versleuteld.",
  pl: "Przeczytaj historie kampanii i skontaktuj się z nami w razie pytań. Bezpieczna płatność · Szyfrowanie SSL.",
  tr: "Kampanya hikâyelerini okuyun ve sorularınız için bize ulaşın. Güvenli ödeme · SSL şifreleme.",
  ar: "اقرأ قصص الحملات وتواصل معنا إذا كانت لديك أسئلة. دفع آمن · تشفير SSL.",
  hi: "अभियानों की कहानियाँ पढ़ें और प्रश्नों के लिए हमसे संपर्क करें। सुरक्षित भुगतान · SSL एन्क्रिप्शन।",
  id: "Baca cerita kampanye dan hubungi kami jika ada pertanyaan. Pembayaran aman · Enkripsi SSL.",
  ja: "キャンペーンのストーリーを読み、ご質問はお問い合わせください。安全な決済 · SSL暗号化。",
  ko: "캠페인 이야기를 읽고 궁금한 점은 문의해 주세요. 안전한 결제 · SSL 암호화.",
  zh: "阅读筹款活动的故事，如有疑问请联系我们。安全结账 · SSL加密。",
  ru: "Читайте истории кампаний и обращайтесь к нам с вопросами. Безопасная оплата · SSL-шифрование.",
  uk: "Читайте історії кампаній і звертайтеся до нас із запитаннями. Безпечна оплата · SSL-шифрування.",
  sv: "Läs kampanjberättelserna och kontakta oss vid frågor. Säker betalning · SSL-krypterad.",
};

export function footerPaymentCopy(lang: string): string {
  return paymentCopy[lang] ?? paymentCopy.en ?? "Secure checkout · SSL encrypted.";
}
