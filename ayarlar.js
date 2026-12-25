// Sitede değiştirilebilen her şey burada. Panel bu listeden kendini kurar.
// [anahtar, panelde görünen ad, varsayılan, tür]
const ALANLAR = [
  { grup: 'Genel', sayfa: '', alanlar: [
    ['ad', 'Sunucu adı', 'Hydracraft'],
    ['renk', 'Ana renk (düğmeler, vurgular)', '#2f6bff', 'renk'],
    ['zemin', 'Arka plan rengi', '#070d1f', 'renk'],
    ['duyuru', 'En üstteki duyuru (boşsa görünmez)', ''],
    ['parabirimi', 'Kredinin adı', 'Kredi']
  ] },
  { grup: 'Üst menü (boş bırakırsan o menü gizlenir)', sayfa: '', alanlar: [
    ['m_magaza', 'Mağaza', 'Mağaza'], ['m_kredi', 'Kredi Yükle', 'Kredi Yükle'], ['m_sandik', 'Sandık', 'Sandık'],
    ['m_siralama', 'Sıralama', 'Sıralama'], ['m_wiki', 'Wiki', 'Wiki'], ['m_nasil', 'Nasıl Oynanır', 'Nasıl Oynanır'],
    ['m_destek', 'Destek', 'Destek'], ['m_basvuru', 'Başvurular', 'Başvurular']
  ] },
  { grup: 'Ana sayfa', sayfa: '', alanlar: [
    ['slogan', 'Büyük başlık', 'Kendi dünyanı kur, birlikte hayatta kal.'],
    ['aciklama', 'Başlığın altındaki yazı', 'Hydracraft, arkadaşlarınla uzun soluklu oynayabileceğin bir SMP sunucusu.', 'uzun'],
    ['ip', 'Sunucu adresi (IP)', 'yakında...'],
    ['port', 'Java portu (25565 ise boş bırak)', ''],
    ['bedrockPort', 'Bedrock portu (boşsa Bedrock görünmez)', ''],
    ['surum', 'Sürüm yazısı', '1.21.11 (Java)'],
    ['k_magaza', 'Mağaza kartı yazısı', 'VIP paketleri ve eşyalar'],
    ['k_kredi', 'Kredi kartı yazısı', 'Shopier ile güvenli ödeme'],
    ['k_siralama', 'Sıralama kartı yazısı', 'En çok oynayanlar'],
    ['k_sandik', 'Sandık kartı yazısı', 'Aldığın eşyalar burada'],
    ['k_destek', 'Destek kartı yazısı', 'Sorun mu var? Bize yaz'],
    ['k_basvuru', 'Başvuru kartı yazısı', 'Ekibimize katıl'],
    ['topluluk', 'Topluluk başlığı', 'Topluluğumuza katıl'],
    ['toplulukYazi', 'Topluluk yazısı', 'Duyurular, etkinlikler ve sohbet için Discord sunucumuza gel.'],
    ['galeriBaslik', 'Fotoğraf bölümü başlığı', 'Sunucudan kareler']
  ] },
  { grup: 'Sosyal medya (https:// ile)', sayfa: '', alanlar: [
    ['discord', 'Discord davet linki', ''], ['youtube', 'YouTube', ''], ['instagram', 'Instagram', ''], ['tiktok', 'TikTok', '']
  ] },
  { grup: 'Mağaza ve kredi sayfaları', sayfa: 'magaza', alanlar: [
    ['magazaBaslik', 'Mağaza başlığı', 'Mağaza'],
    ['magazaYazi', 'Mağaza açıklaması', 'Aldığın her şey sandığına düşer, istediğin zaman etkinleştirirsin.'],
    ['krediBaslik', 'Kredi sayfası başlığı', 'Kredi Yükle'],
    ['krediYazi', 'Kredi sayfası açıklaması', 'Ödeme Shopier sayfasında yapılır. Onaylanınca kredi hesabına kendiliğinden eklenir.', 'uzun']
  ] },
  { grup: 'Wiki sayfası', sayfa: 'wiki', alanlar: [['s_wiki', 'Wiki yazısı (## ile başlayan satır başlık olur)', '## Başlarken\nWiki yakında doldurulacak.', 'uzun']] },
  { grup: 'Nasıl Oynanır sayfası', sayfa: 'nasil', alanlar: [
    ['s_nasil', 'Nasıl oynanır yazısı', '## Sunucuya giriş\nMinecraft Java Edition 1.21.11 sürümünü aç.\nÇok Oyunculu > Sunucu Ekle yolunu izle.\nSunucu adresini yapıştır ve bağlan.\n\n## İlk giriş\nSitede kayıt olduysan /giris şifren yeterli.\nOlmadıysan /kayit şifre şifre yaz.', 'uzun'],
    ['kurallar', 'Kurallar (her satır bir madde)', 'Hile ve makro kullanmak yasaktır.\nDiğer oyunculara hakaret etmek yasaktır.\nBaşkalarının yapılarına zarar vermek yasaktır.\nReklam yapmak yasaktır.', 'uzun']
  ] },
  { grup: 'Destek sayfası', sayfa: 'destek', alanlar: [['s_destek', 'Destek yazısı', 'Hata bildirimi ve sorular için Discord sunucumuzda talep aç.', 'uzun']] },
  { grup: 'Alt kısım ve sözleşmeler', sayfa: 'iletisim', alanlar: [
    ['hakkinda', 'Alt kısım yazısı', 'Hydracraft bir SMP Minecraft sunucusudur.', 'uzun'],
    ['eposta', 'İletişim e-postası', ''],
    ['s_iletisim', 'İletişim sayfası', 'Bize Discord üzerinden ulaşabilirsin.', 'uzun'],
    ['s_mesafeli', 'Mesafeli Satış Sözleşmesi', '', 'uzun'],
    ['s_uyelik', 'Üyelik Sözleşmesi', '', 'uzun'],
    ['s_gizlilik', 'Gizlilik Sözleşmesi', '', 'uzun'],
    ['s_kvkk', 'KVKK Aydınlatma Metni', '', 'uzun']
  ] }
];
// Panelden değiştirilebilen görseller: [yer, ad, sitedeki varsayılan dosya]
const GORSELLER = [
  ['logo', 'Logo', 'logo.png', ''],
  ['arkaplan', 'Ana sayfa büyük arka plan', 'img-1798075990428.jpg', ''],
  ['magaza', 'Mağaza kartı resmi', '', ''], ['kredi', 'Kredi kartı resmi', '', ''], ['siralama', 'Sıralama kartı resmi', '', ''],
  ['sandik', 'Sandık kartı resmi', '', ''], ['destek', 'Destek kartı resmi', '', ''], ['basvuru', 'Başvuru kartı resmi', '', '']
];
const VARSAYILAN = Object.fromEntries(ALANLAR.flatMap(g => g.alanlar.map(a => [a[0], a[2]])));
