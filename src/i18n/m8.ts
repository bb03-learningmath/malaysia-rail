/** Texts for Milestone 8: electric lines, power outages and small station works. English first, then Malay. */
const T = {
  'stock.regionalEmu': ['regional electric train', 'tren elektrik wilayah'], 'stock.electricLoco': ['electric locomotive and wagons', 'lokomotif elektrik dan gerabak'],
  'nl.rule': ['1,000 mm gauge, with overhead wire from the first day ({n} a km, included).', 'Tolok 1,000 mm, dengan wayar atas dari hari pertama ({n} sekilometer, sudah termasuk).'],
  'nl.ruleWide': ['1,435 mm gauge, like the line it goes on from, with overhead wire from the first day ({n} a km, included).', 'Tolok 1,435 mm, seperti laluan yang disambungnya, dengan wayar atas dari hari pertama ({n} sekilometer, sudah termasuk).'],
  'fl.battery': ['Add batteries', 'Tambah bateri'], 'fl.batteryOn': ['Batteries for signals and stations', 'Bateri untuk isyarat dan stesen'], 'vt.battery': ['batteries for signals and stations', 'bateri untuk isyarat dan stesen'],
  'ou.title': ['Power out around {name}', 'Bekalan kuasa terputus sekitar {name}'], 'ou.now': ['Until {date}. Delays are at {n} of what they would be if you did nothing.', 'Sehingga {date}. Kelewatan kini {n} daripada kelewatan jika anda tidak berbuat apa-apa.'], 'ou.free': ['Free', 'Percuma'],
  'ou.inform': ['Tell passengers', 'Maklumkan penumpang'], 'oud.inform': ['Staff and messages at every stop. People forgive more.', 'Kakitangan dan mesej di setiap hentian. Orang lebih memaafkan.'],
  'ou.hold': ['Hold trains at platforms', 'Tahan tren di platform'], 'oud.hold': ['Nobody is stuck in a dark train. Everything runs a little later.', 'Tiada siapa terperangkap dalam tren gelap. Semuanya lewat sedikit.'],
  'ou.feed': ['Switch to a neighbouring point', 'Tukar ke titik berjiran'], 'oud.feed': ['Helps most, from tomorrow. The neighbour needs power to spare.', 'Paling membantu, mulai esok. Titik jiran mesti ada kuasa lebih.'],
  'ou.rescue': ['Send a diesel engine', 'Hantar lokomotif diesel'], 'oud.rescue': ['Pulls stranded trains out of the way.', 'Menarik tren yang tersadai dari laluan.'],
  'ou.buses': ['Run replacement buses', 'Jalankan bas gantian'], 'oud.buses': ['Take over some of the short trips.', 'Mengambil alih sebahagian perjalanan pendek.'],
  'ou.calm': ['No random power failures', 'Tiada gangguan kuasa rawak'], 'why.noLender': ['No neighbouring point has power to spare.', 'Tiada titik berjiran yang mempunyai kuasa lebih.'],
  'sp.small': ['Small works', 'Kerja kecil'], 'sp.liftOut': ['The lifts are out of order until {date}.', 'Lif rosak sehingga {date}.'], 'sp.pathShut': ['The crossing on foot is closed: more than {n} trains a day each way.', 'Lintasan kaki ditutup: lebih daripada {n} tren sehari setiap arah.'],
  'up.sheet': ['Departure sheet', 'Jadual bertampal'], 'upd.sheet': ['People come at the right time and wait less', 'Orang datang pada masa yang sesuai dan kurang menunggu'],
  'up.helpPoint': ['Help button and cameras', 'Butang bantuan dan kamera'], 'upd.helpPoint': ['More people feel safe here after dark', 'Lebih ramai berasa selamat di sini selepas gelap'],
  'up.boards': ['Coach position boards', 'Papan kedudukan gerabak'], 'upd.boards': ['People stand in the right place, so trains stop for less time', 'Orang berdiri di tempat yang betul, jadi tren berhenti lebih singkat'],
  'up.walks': ['Covered walks', 'Laluan berbumbung'], 'upd.walks': ['Dry from the road and the bus bay to the platform', 'Kering dari jalan dan ruang bas ke platform'],
  'up.cool': ['Fans and drinking water', 'Kipas dan air minuman'], 'upd.cool': ['Waiting in the heat feels shorter', 'Menunggu dalam panas terasa lebih singkat'],
  'up.ramps': ['Long ramps', 'Tanjakan panjang'], 'upd.ramps': ['Step-free without lifts. They need space, and cannot break', 'Tanpa tangga dan tanpa lif. Memerlukan ruang, dan tidak boleh rosak'],
  'up.passage': ['Public way through the station', 'Laluan awam melalui stesen'], 'upd.passage': ['The station joins both sides of the town', 'Stesen menghubungkan kedua-dua belah bandar'],
  'up.footpath': ['Crossing on foot', 'Lintasan kaki'], 'upd.footpath': ['With lights and a gate. Only where few trains pass', 'Dengan lampu dan pagar. Hanya di tempat yang kurang tren'],
  'up.busStation': ['Bus station next door', 'Stesen bas di sebelah'], 'upd.busStation': ['Bays beside the entrance make changing between bus and train shorter', 'Ruang bas di sebelah pintu masuk memendekkan pertukaran bas dan tren'],
  'why.needBay': ['Build the bus bay first.', 'Bina ruang bas dahulu.'], 'why.needStation': ['A halt is too small for this.', 'Hentian ini terlalu kecil untuk itu.'], 'why.noSpace': ['There is no room for this at a large station.', 'Tiada ruang untuk ini di stesen besar.'], 'why.tooBusy': ['Too many trains pass for people to cross on foot.', 'Terlalu banyak tren lalu untuk orang melintas berjalan kaki.'],
  'alert.lift': ['The lifts at {name} are out of order for {days} {days|day|days}.', 'Lif di {name} rosak selama {days} hari.'], 'alert.liftRamp': ['The lifts at {name} are out of order for {days} {days|day|days}. The ramps still work.', 'Lif di {name} rosak selama {days} hari. Tanjakan masih boleh digunakan.'],
} as const satisfies Record<string, readonly [string, string]>;
type Key = keyof typeof T;
const pick = (i: 0 | 1) => Object.fromEntries(Object.entries(T).map(([k, v]) => [k, v[i]])) as Record<Key, string>;
export const m8en = pick(0), m8ms = pick(1);
