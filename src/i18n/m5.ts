/** Texts added with Milestone 5, as [English, Malay]. */
import { BIG_SKILLS } from '../config/m5';
const T = {
  // ---- season ----
  'sn.title': ['What is happening', 'Apa yang berlaku'], 'sn.next': ['Next long holiday: {name}. The busy days run from {from} to {to}.', 'Cuti panjang seterusnya: {name}. Hari sibuk dari {from} hingga {to}.'],
  'sn.now': ['{name}: the busy days run until {to}.', '{name}: hari sibuk hingga {to}.'], 'sn.none': ['Nothing unusual today.', 'Tiada yang luar biasa hari ini.'],
  'sn.plan': ['Long-distance trains at long holidays', 'Tren jarak jauh pada cuti panjang'], 'sn.0': ['Normal timetable', 'Jadual biasa'], 'sn.d0': ['Costs nothing extra. Full trains leave people behind.', 'Tiada kos tambahan. Tren penuh meninggalkan orang.'],
  'sn.1': ['{n} more trains', '{n} lebih banyak tren'], 'sn.d1': ['Each one costs {c} of a normal train.', 'Setiap satu berharga {c} daripada tren biasa.'], 'sn.2': ['Every train that can be found: {n} more', 'Setiap tren yang ada: {n} lebih'], 'sn.d2': ['Hired trains and overtime: {c} of the normal price. More trains are late.', 'Tren sewa dan kerja lebih masa: {c} daripada harga biasa. Lebih banyak tren lewat.'],
  'sn.until': ['Until about {date}', 'Hingga kira-kira {date}'], 'sn.done': ['You have answered this.', 'Anda sudah bertindak.'], 'sn.guess': ['Dates of movable holidays can be a day or two off.', 'Tarikh cuti yang berubah boleh berbeza sehari dua.'],
  'hol.raya': ['Hari Raya Aidilfitri', 'Hari Raya Aidilfitri'], 'hol.lunar': ['Lunar New Year', 'Tahun Baharu Cina'], 'hol.harvest': ['Kaamatan and Gawai', 'Kaamatan dan Gawai'], 'hol.yearEnd': ['Year-end holidays', 'Cuti akhir tahun'],
  'alert.holiday': ['{name}: the busy days begin in {n} days. The Story tab holds the plan for extra trains.', '{name}: hari sibuk bermula dalam {n} hari. Tab Cerita mengandungi pelan tren tambahan.'],
  'alert.holidayDone': ['{name}: the busy days are over. {n} trips, and nearly everybody found a place.', '{name}: hari sibuk telah berakhir. {n} perjalanan, dan hampir semua orang mendapat tempat.'], 'alert.holidayFull': ['{name}: the busy days are over. {n} trips. About {away} people found no place on a train.', '{name}: hari sibuk telah berakhir. {n} perjalanan. Kira-kira {away} orang tidak mendapat tempat.'],
  'alert.event': ['{name}. The Story tab says more.', '{name}. Lihat tab Cerita.'], 'alert.eventOver': ['Over: {name}.', 'Tamat: {name}.'],
  'ev.highway': ['A landslide has closed the highway', 'Tanah runtuh menutup lebuh raya'], 'evd.highway': ['More people want long-distance trains than usual.', 'Lebih ramai mahu tren jarak jauh daripada biasa.'], 'evf.highway': ['Hire coaches to bring drivers to the stations', 'Sewa bas untuk membawa pemandu ke stesen'],
  'ev.match': ['A cup final in the city', 'Perlawanan akhir di bandar'], 'evd.match': ['Fans travel in the afternoon and go home late.', 'Peminat bergerak pada waktu petang dan pulang lewat.'], 'evf.match': ['Staff and late trains until everyone is home', 'Kakitangan dan tren lewat sehingga semua pulang'],
  'ev.haze': ['Haze', 'Jerebu'], 'evd.haze': ['People stay at home, and drivers see signals later.', 'Orang tinggal di rumah, dan pemandu lewat nampak isyarat.'], 'evf.haze': ['Hand out masks and seal the waiting rooms', 'Edarkan pelitup muka dan tutup rapat bilik menunggu'],
  'ev.heat': ['A hot spell', 'Cuaca panas terik'], 'evd.heat': ['Rails expand, so trains run slower in the afternoon.', 'Rel mengembang, jadi tren lebih perlahan pada waktu petang.'], 'evf.heat': ['Send crews to check and cool the worst curves', 'Hantar kru memeriksa dan menyejukkan selekoh paling teruk'],
  'ev.flu': ['A bad flu season', 'Musim selesema yang teruk'], 'evd.flu': ['Fewer people travel.', 'Kurang orang membuat perjalanan.'], 'evf.flu': ['Clean trains more often and open the windows', 'Bersihkan tren lebih kerap dan buka tingkap'],
  'ev.roadworks': ['Long road works in the city', 'Kerja jalan yang panjang di bandar'], 'evd.roadworks': ['Some drivers try the train.', 'Sebahagian pemandu mencuba tren.'],
  'ev.busStrike': ['Bus drivers are on strike', 'Pemandu bas mogok'], 'evd.busStrike': ['Some people cannot reach their station.', 'Ada yang tidak dapat sampai ke stesen.'], 'evf.busStrike': ['Hire vans for the busiest stations', 'Sewa van untuk stesen tersibuk'],
  'ev.visitors': ['A good year for visitors', 'Tahun yang baik untuk pelawat'], 'evd.visitors': ['More people take long trips for pleasure.', 'Lebih ramai membuat perjalanan jauh untuk bersantai.'],
  'ev.port': ['A crane has broken at the port', 'Kren rosak di pelabuhan'], 'evd.port': ['Less goods to carry until it works again.', 'Kurang barang untuk dibawa sehingga ia berfungsi semula.'], 'evf.port': ['Pay for a mobile crane', 'Bayar kren bergerak'],
  'ev.dam': ['A large building site upriver', 'Tapak binaan besar di hulu'], 'evd.dam': ['More materials and more workers to carry.', 'Lebih banyak bahan dan pekerja untuk dibawa.'],
  'alert.grantBack': ['A year of sound accounts: the ministry gives back {n}% of the monthly grant.', 'Setahun akaun yang kukuh: kementerian memulangkan {n}% geran bulanan.'],
  // ---- quests ----
  'income.month': ['Brings {n} a month', 'Membawa {n} sebulan'], 'income.tiles': ['Tiles by rail', 'Jubin dengan kereta api'], 'income.fish': ['Fish on the night train', 'Ikan di tren malam'], 'income.bazaar': ['Rent from the platform market', 'Sewa dari pasar platform'],
  // ---- simple modes ----
  'hp.title': ['Let staff do it', 'Biar kakitangan lakukan'], 'hp.why': ['Staff do a fair job, not the best one. You can take over again at any time.', 'Kakitangan bekerja dengan baik, tetapi bukan yang terbaik. Anda boleh mengambil alih semula pada bila-bila masa.'],
  'hp.timetable': ['Timetables', 'Jadual'], 'hpd.timetable': ['Once a month: more trains where they are full and earn their whole cost, fewer where they are empty. {n} a month.', 'Sebulan sekali: lebih tren di tempat yang penuh dan menampung kosnya, kurang di tempat yang kosong. {n} sebulan.'],
  'hp.buses': ['Feeder buses', 'Bas pengantara'], 'hpd.buses': ['Once a month: times the buses to the trains, with one bus for each train. {n} a month.', 'Sebulan sekali: menyelaraskan bas dengan tren, satu bas bagi setiap tren. {n} sebulan.'],
  'hp.repairs': ['Repairs', 'Pembaikan'], 'hpd.repairs': ['Area managers inspect and mend the worst places. Part of the normal upkeep.', 'Pengurus kawasan memeriksa dan membaiki tempat paling teruk. Sebahagian daripada penyelenggaraan biasa.'],
  'hp.mine': ['Keep this timetable in my own hands', 'Biar saya sendiri menguruskan jadual ini'],
  // ---- levels beyond 50 ----
  'ms.title': ['Lasting gains', 'Kelebihan kekal'], 'ms.points': ['{n} {n|point|points} to spend here', '{n} mata untuk digunakan di sini'], 'ms.why': ['From level 51, every level without a skill or a large unlock brings a point. Each point makes one thing a little better, for good.', 'Dari tahap 51, setiap tahap tanpa kemahiran atau pembukaan besar membawa satu mata. Setiap mata memperbaiki satu perkara sedikit, untuk selamanya.'],
  'ms.rank': ['{n} of {max}: {now} now', '{n} daripada {max}: {now} sekarang'], 'ms.add': ['Add a point', 'Tambah mata'], 'ms.next': ['Next large unlocks', 'Pembukaan besar seterusnya'],
  'ms.wear': ['Track wears more slowly', 'Landasan haus lebih perlahan'], 'ms.repair': ['Track work costs less', 'Kerja landasan lebih murah'], 'ms.energy': ['Trains use less energy', 'Tren menggunakan kurang tenaga'], 'ms.recovery': ['Fewer small delays', 'Kurang kelewatan kecil'], 'ms.lease': ['Trains cost less to keep', 'Kos menyimpan tren lebih rendah'], 'ms.build': ['Building costs less', 'Pembinaan lebih murah'], 'ms.stations': ['Stations cost less to run', 'Kos stesen lebih rendah'], 'ms.buses': ['Buses cost less to run', 'Kos bas lebih rendah'], 'ms.approvals': ['Approvals take less time', 'Kelulusan lebih cepat'], 'ms.trust': ['Good work earns more trust', 'Kerja baik meraih lebih kepercayaan'],
  'pr.title': ['Beyond level 750', 'Melepasi tahap 750'], 'pr.why': ['Each level after 750 opens one more colour for your trains. Colours change nothing else.', 'Setiap tahap selepas 750 membuka satu lagi warna untuk tren anda. Warna tidak mengubah perkara lain.'], 'pr.colour': ['Colour {n}', 'Warna {n}'],
  // ---- tutorial ----
  'tu.title': ['First steps', 'Langkah pertama'], 'tu.step': ['Step {n} of {all}', 'Langkah {n} daripada {all}'], 'tu.skip': ['Close the guide', 'Tutup panduan'], 'tu.next': ['Next', 'Seterusnya'], 'tu.done': ['Start playing', 'Mula bermain'], 'tu.again': ['Show the first steps again', 'Tunjukkan langkah pertama semula'],
  'tu.1': ['These are your railways. Drag the map to look around.', 'Ini keretapi anda. Seret peta untuk melihat sekeliling.'],
  'tu.2': ['Your first goal: a small line in Johor that nobody rides. The Story tab always says what to do next.', 'Matlamat pertama: laluan kecil di Johor yang tiada penumpang. Tab Cerita sentiasa memberitahu langkah seterusnya.'],
  'tu.3': ['Open the Services tab and choose “South: Kempas Baru – Pasir Gudang”.', 'Buka tab Khidmat dan pilih “Selatan: Kempas Baru – Pasir Gudang”.'],
  'tu.4': ['Set 8 trips each way and press Save. More trains, less waiting, higher costs.', 'Tetapkan 8 perjalanan setiap arah dan simpan. Lebih banyak tren, kurang menunggu, kos lebih tinggi.'],
  'tu.5': ['Press “Restart service”. The trains begin again tomorrow.', 'Tekan “Mulakan semula”. Tren bermula semula esok.'],
  'tu.6': ['Few people live near the stops. In Projects, propose the halt at Taman Daya. It takes over a year, so start today.', 'Tidak ramai tinggal berhampiran hentian. Di Projek, cadangkan hentian di Taman Daya. Ia mengambil lebih setahun, jadi mulakan hari ini.'],
  'tu.7': ['Press Next event at the bottom. Time runs until somebody needs you.', 'Tekan Peristiwa berikut di bawah. Masa berjalan sehingga ada orang memerlukan anda.'],
  'tu.8': ['People will come to you with requests. Their faces wait in the top bar. Press ? whenever a word is unclear.', 'Orang akan datang dengan permintaan. Wajah mereka menunggu di bar atas. Tekan ? apabila ada perkataan yang tidak jelas.'],
} as const;
const ROMAN = ['', ' II', ' III', ' IV', ' V', ' VI', ' VII', ' VIII', ' IX'];
const BIG: Record<string, [string, string, string, string]> = {
  crew: ['Another track crew', 'Satu lagi kru landasan', 'One more repair crew in every region that has one.', 'Satu lagi kru pembaikan di setiap wilayah yang ada kru.'],
  credit: ['A better name at the banks', 'Nama lebih baik di bank', 'Every region may borrow 6% more.', 'Setiap wilayah boleh meminjam 6% lebih.'],
  study: ['Surveyors on the staff', 'Juruukur sebagai kakitangan', 'Studies of new lines take 6% less time.', 'Kajian laluan baharu 6% lebih cepat.'],
  funds: ['A desk for grants', 'Meja geran', 'You may apply for building grants 25 days sooner.', 'Anda boleh memohon geran pembinaan 25 hari lebih awal.'],
  lasting: ['Friends in every party', 'Kawan dalam setiap parti', 'Less trust is lost when a government changes.', 'Kurang kepercayaan hilang apabila kerajaan bertukar.'],
  access: ['An open door', 'Pintu terbuka', 'Governments hear you 10 days sooner after a briefing.', 'Kerajaan menerima anda 10 hari lebih awal selepas taklimat.'],
  support: ['Proof of what lines are worth', 'Bukti nilai laluan', 'The budget for lines that lose money grows by 5%.', 'Bajet untuk laluan yang rugi bertambah 5%.'],
  rush: ['Holiday crews', 'Kru cuti', '4% more extra trains at long holidays, when you plan any.', '4% lebih tren tambahan pada cuti panjang, jika anda merancangnya.'],
};
const bigTexts = (l: 0 | 1) => Object.fromEntries(BIG_SKILLS.flatMap((s) => { const n = Number(s.id.slice(-1)), k = BIG[s.id.slice(0, -1)]; return [['sk.' + s.id, k[l] + ROMAN[n - 1]], ['skd.' + s.id, k[2 + l]]]; })) as Record<string, string>;
type Text = Record<keyof typeof T, string>;
const pick = (i: 0 | 1) => ({ ...bigTexts(i), ...Object.fromEntries(Object.entries(T).map(([k, v]) => [k, v[i]])) }) as Text;
export const m5en = pick(0), m5ms = pick(1);
