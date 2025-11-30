-- phpMyAdmin SQL Dump
-- version 5.2.1
-- https://www.phpmyadmin.net/
--
-- Host: 127.0.0.1
-- Waktu pembuatan: 30 Nov 2025 pada 16.05
-- Versi server: 10.4.32-MariaDB
-- Versi PHP: 8.0.30

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;
SET time_zone = "+00:00";


/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;

--
-- Database: `bukuresep`
--

-- --------------------------------------------------------

--
-- Struktur dari tabel `collections`
--

CREATE TABLE `collections` (
  `id` int(11) NOT NULL,
  `username` varchar(50) DEFAULT NULL,
  `name` varchar(100) DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data untuk tabel `collections`
--

INSERT INTO `collections` (`id`, `username`, `name`, `created_at`) VALUES
(2, 'abcd', 'Kuah-kuahan yaaw hihi', '2025-11-28 17:41:27'),
(3, 'nvtsrt', 'cemilan kuww', '2025-11-30 14:19:46');

-- --------------------------------------------------------

--
-- Struktur dari tabel `collection_items`
--

CREATE TABLE `collection_items` (
  `id` int(11) NOT NULL,
  `collection_id` int(11) DEFAULT NULL,
  `recipe_id` int(11) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data untuk tabel `collection_items`
--

INSERT INTO `collection_items` (`id`, `collection_id`, `recipe_id`) VALUES
(1, NULL, 4),
(2, 2, 4),
(3, 3, 11);

-- --------------------------------------------------------

--
-- Struktur dari tabel `follows`
--

CREATE TABLE `follows` (
  `id` int(11) NOT NULL,
  `follower_id` varchar(50) DEFAULT NULL,
  `following_id` varchar(50) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data untuk tabel `follows`
--

INSERT INTO `follows` (`id`, `follower_id`, `following_id`) VALUES
(1, 'abcd', 'cantikmanis'),
(18, 'nvtsrt', 'abcd');

-- --------------------------------------------------------

--
-- Struktur dari tabel `meal_plans`
--

CREATE TABLE `meal_plans` (
  `id` int(11) NOT NULL,
  `username` varchar(50) NOT NULL,
  `recipe_id` int(11) NOT NULL,
  `day_name` varchar(20) NOT NULL,
  `meal_time` varchar(20) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data untuk tabel `meal_plans`
--

INSERT INTO `meal_plans` (`id`, `username`, `recipe_id`, `day_name`, `meal_time`) VALUES
(1, 'abcd', 11, 'Senin', 'Pagi'),
(2, 'abcd', 4, 'Rabu', 'Siang'),
(3, 'nvtsrt', 11, 'Rabu', 'Pagi');

-- --------------------------------------------------------

--
-- Struktur dari tabel `notifications`
--

CREATE TABLE `notifications` (
  `id` int(11) NOT NULL,
  `username` varchar(50) DEFAULT NULL,
  `message` text DEFAULT NULL,
  `type` varchar(20) DEFAULT 'info',
  `is_read` tinyint(1) DEFAULT 0,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data untuk tabel `notifications`
--

INSERT INTO `notifications` (`id`, `username`, `message`, `type`, `is_read`, `created_at`) VALUES
(1, 'cantikmanis', 'Selamat datang di ResepApp! Mulai jelajahi resep sekarang.', 'success', 1, '2025-11-28 16:22:57'),
(2, 'cantikmanis', 'abcd mulai mengikuti Anda!', 'info', 1, '2025-11-28 16:45:48'),
(3, 'abcd', 'nvtsrt mulai mengikuti Anda!', 'info', 0, '2025-11-29 14:48:33');

-- --------------------------------------------------------

--
-- Struktur dari tabel `recipes`
--

CREATE TABLE `recipes` (
  `id` int(11) NOT NULL,
  `title` varchar(100) NOT NULL,
  `category` varchar(50) DEFAULT NULL,
  `description` text DEFAULT NULL,
  `image` varchar(255) DEFAULT NULL,
  `cooking_time` int(11) DEFAULT 0,
  `servings` int(11) DEFAULT 1,
  `difficulty` varchar(20) DEFAULT 'Mudah',
  `author` varchar(50) DEFAULT NULL,
  `ingredients` text DEFAULT NULL,
  `estimated_cost` int(11) DEFAULT 0,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data untuk tabel `recipes`
--

INSERT INTO `recipes` (`id`, `title`, `category`, `description`, `image`, `cooking_time`, `servings`, `difficulty`, `author`, `ingredients`, `estimated_cost`, `created_at`) VALUES
(2, 'Nasi Goreng Spesial', 'Makanan', '1. Panaskan sedikit minyak di wajan. Masukkan telur, buat orak-arik hingga matang, lalu sisihkan di pinggir wajan.\n2. Tumis bawang putih dan bawang merah hingga harum dan berwarna keemasan.\n3. Masukkan potongan ayam dan bakso, aduk rata hingga ayam berubah warna dan matang.\n4. Masukkan nasi putih. Aduk cepat dengan api besar agar nasi tidak menggumpal dan aroma asap keluar (wok hei).\n5. Tambahkan kecap manis, saus tiram, garam, dan merica. Aduk terus hingga bumbu merata dan nasi mengering.\n6. Terakhir, masukkan daun bawang, aduk sebentar hingga layu. Angkat dan sajikan dengan kerupuk.', 'nasi_goreng.jpg', 20, 2, 'Mudah', 'admin', '- 2 piring nasi putih (sebaiknya nasi kemarin)\n- 2 butir telur ayam\n- 5 butir bakso sapi, iris tipis\n- 100gr dada ayam, potong dadu/suwir\n- 3 siung bawang putih, cincang halus\n- 5 siung bawang merah, iris tipis\n- 2 batang daun bawang, iris serong\n- 2 sdm kecap manis\n- 1 sdm saus tiram\n- 1 sdt garam & 1/2 sdt merica', 0, '2025-11-28 11:28:08'),
(3, 'Rendang Daging Sapi', 'Makanan', '1. Siapkan wajan besar. Masukkan santan, serai, daun jeruk, daun kunyit, lengkuas, dan bumbu halus. Aduk rata.\n2. Masak santan dengan api sedang sambil terus diaduk agar santan tidak pecah hingga mendidih.\n3. Masukkan potongan daging sapi. Kecilkan api. Masak sambil sesekali diaduk agar tidak gosong di bagian bawah.\n4. Terus masak hingga santan menyusut dan mengental (menjadi kalio). Proses ini memakan waktu sekitar 2 jam.\n5. Lanjutkan memasak dengan api sangat kecil sampai santan kering dan mengeluarkan minyak (berwarna coklat gelap/hitam). Total waktu masak sekitar 4 jam agar daging empuk sempurna.', 'rendang.jpg', 240, 5, 'Sulit', 'admin', '- 1 kg daging sapi (bagian paha/gandik), potong kotak\n- 1 liter santan kental dari 3 butir kelapa\n- 2 batang serai, memarkan\n- 4 lembar daun jeruk & 2 lembar daun kunyit\n- 1 ruas lengkuas, memarkan\n- Bumbu Halus: 100gr cabe merah, 10 bawang merah, 5 bawang putih, 3 cm jahe, 3 cm kunyit, 4 butir kemiri', 0, '2025-11-28 11:28:08'),
(4, 'Soto Ayam Lamongan', 'Makanan', '1. Rebus ayam dalam air mendidih hingga empuk. Ambil ayamnya, tiriskan, lalu goreng sebentar hingga berkulit. Suwir-suwir dagingnya.\n2. Tumis bumbu halus bersama serai, daun salam, dan daun jeruk hingga harum matang.\n3. Masukkan tumisan bumbu ke dalam air kaldu bekas rebusan ayam. Tambahkan garam, gula, dan kaldu bubuk. Masak hingga mendidih kembali.\n4. Siapkan mangkuk. Tata soun, kol, tauge, dan ayam suwir.\n5. Siram dengan kuah soto panas. Taburi dengan bubuk koya, seledri, dan bawang goreng. Sajikan dengan jeruk nipis.', 'soto_ayam.jpg', 60, 4, 'Sedang', 'admin', '- 1/2 ekor ayam kampung\n- 2 liter air\n- 2 batang serai & 3 lembar daun salam\n- 3 lembar daun jeruk\n- Bumbu Halus: 8 bawang merah, 5 bawang putih, 2 cm jahe, 2 cm kunyit, 3 butir kemiri\n- Pelengkap: Soun, kol iris, tauge, telur rebus\n- Koya: Kerupuk udang & bawang putih goreng dihaluskan', 0, '2025-11-28 11:28:08'),
(5, 'Sate Ayam Madura', 'Makanan', '1. Cuci bersih ayam, lumuri dengan air jeruk nipis dan garam. Diamkan 15 menit, lalu tusuk dengan tusuk sate.\n2. Haluskan semua bahan bumbu kacang (kacang, bawang, cabe, kemiri). Tumis bumbu halus hingga berminyak, tambahkan air, gula merah, garam, dan kecap manis. Masak hingga mengental.\n3. Ambil sedikit bumbu kacang, campur dengan kecap manis dan sedikit minyak di piring datar. Gulingkan sate mentah di campuran ini.\n4. Bakar sate di atas arang atau panggangan hingga matang dan berwarna kecokelatan, sambil sesekali diolesi bumbu.\n5. Sajikan sate dengan siraman sisa bumbu kacang, irisan bawang merah mentah, dan lontong.', 'sate_ayam.jpg', 45, 3, 'Sedang', 'admin', '- 500gr daging ayam fillet, potong dadu\n- Tusuk sate secukupnya\n- Bumbu Marinasi: Air jeruk nipis & sedikit garam\n- Bumbu Kacang: 200gr kacang tanah goreng, 3 bawang putih, 3 cabe merah, 3 butir kemiri, gula merah, kecap manis', 0, '2025-11-28 11:28:08'),
(6, 'Gado-Gado Jakarta', 'Makanan', '1. Siapkan cobek besar. Ulek cabe, terasi, garam, dan gula merah hingga halus.\n2. Masukkan kacang tanah goreng, ulek hingga halus (tingkat kehalusan sesuai selera).\n3. Tambahkan air asam jawa dan sedikit air matang, aduk hingga bumbu mengental dan creamy.\n4. Masukkan potongan sayuran rebus, tahu, tempe, dan kentang ke dalam cobek/piring bumbu. Aduk rata hingga semua bahan terbalut bumbu.\n5. Pindahkan ke piring saji. Tambahkan irisan telur rebus, bawang goreng, dan kerupuk udang di atasnya.', 'gado_gado.jpg', 30, 2, 'Mudah', 'admin', '- Sayuran: Kangkung, bayam, kacang panjang, tauge, labu siam (semua direbus matang)\n- Pelengkap: Tahu goreng, tempe goreng, kentang rebus, telur rebus\n- Bumbu Kacang: 200gr kacang tanah goreng, 2 cabe merah, 1 sdt terasi bakar, 1 sdm gula merah, 1 sdt garam, air asam jawa secukupnya', 0, '2025-11-28 11:28:08'),
(7, 'Es Teler Segar', 'Minuman', '1. Siapkan gelas saji atau mangkuk besar.\n2. Susun alpukat, potongan nangka, dan kelapa muda di dasar gelas.\n3. Masukkan es batu serut hingga memenuhi gelas.\n4. Tuangkan sirup gula secukupnya (sesuai selera manis).\n5. Siram bagian atas es dengan susu kental manis secara melimpah.\n6. Sajikan segera selagi dingin.', 'es_teler.jpg', 10, 1, 'Mudah', 'admin', '- 2 buah alpukat matang, kerok dagingnya\n- 10 butir nangka, potong dadu kecil\n- 1 butir kelapa muda, kerok dagingnya\n- Susu kental manis putih secukupnya\n- Sirup gula (air + gula pasir direbus)\n- Es batu serut atau es cube', 0, '2025-11-28 11:28:08'),
(8, 'Jus Alpukat Coklat', 'Minuman', '1. Belah alpukat, kerok dagingnya dan masukkan ke dalam blender.\n2. Tambahkan gula pasir, air matang, dan sedikit es batu ke dalam blender.\n3. Blender dengan kecepatan tinggi hingga teksturnya halus dan creamy.\n4. Siapkan gelas. Hias dinding bagian dalam gelas dengan susu kental manis coklat (putar gelas sambil menuang susu).\n5. Tuang jus alpukat ke dalam gelas.\n6. Tambahkan sisa susu coklat di bagian atas sebagai topping.', 'jus_alpukat.jpg', 5, 1, 'Mudah', 'admin', '- 2 buah alpukat mentega matang\n- 2 sdm gula pasir (atau sesuai selera)\n- 1 sachet susu kental manis coklat\n- 100ml air matang\n- Es batu secukupnya', 0, '2025-11-28 11:28:08'),
(9, 'Wedang Jahe Hangat', 'Minuman', '1. Siapkan panci, masukkan air, jahe geprek, serai, dan daun pandan.\n2. Masak dengan api sedang hingga mendidih dan aroma rempah keluar kuat.\n3. Masukkan gula merah sisir. Aduk rata hingga gula larut sepenuhnya.\n4. Kecilkan api, biarkan mendidih perlahan (simmer) selama 5-10 menit agar rasa jahe semakin meresap.\n5. Matikan api. Saring air jahe ke dalam gelas saji agar ampas tidak terbawa.\n6. Nikmati selagi hangat untuk menghangatkan badan.', 'wedang_jahe.jpg', 15, 2, 'Mudah', 'admin', '- 2 ruas jahe besar, bakar sebentar lalu geprek/memarkan\n- 1 batang serai, memarkan\n- 100gr gula merah, sisir halus\n- 1 lembar daun pandan, ikat simpul\n- 600ml air', 0, '2025-11-28 11:28:08'),
(10, 'Pisang Goreng Keju', 'Cemilan', '1. Kupas pisang, belah menjadi dua memanjang (bentuk kipas) tanpa putus di ujungnya.\n2. Buat adonan pencelup: Campur tepung terigu, tepung beras, gula, garam, dan air. Aduk hingga kekentalan sedang (tidak terlalu cair).\n3. Panaskan minyak goreng yang cukup banyak dalam wajan.\n4. Celupkan pisang ke dalam adonan tepung hingga rata, lalu masukkan ke minyak panas.\n5. Goreng dengan api sedang hingga berwarna kuning keemasan dan kulitnya renyah. Angkat dan tiriskan.\n6. Tata di piring, taburi parutan keju cheddar yang banyak dan siram dengan susu kental manis.', 'pisang_keju.jpg', 20, 3, 'Mudah', 'admin', '- 6 buah pisang kepok matang tapi tidak lembek\n- 100gr tepung terigu\n- 2 sdm tepung beras (agar renyah)\n- 1 sdm gula pasir & sejumput garam\n- Air secukupnya\n- Topping: Keju cheddar parut & Susu kental manis', 0, '2025-11-28 11:28:08'),
(11, 'Bakwan Jagung Renyah', 'Cemilan', '1. Ulek kasar separuh bagian jagung pipil (jangan sampai hancur total agar ada tekstur), sisanya biarkan utuh.\n2. Campurkan jagung dengan bumbu halus, tepung terigu, tepung beras, telur, dan daun bawang dalam satu wadah.\n3. Tambahkan sedikit air jika adonan terlalu kering, aduk hingga rata dan kental.\n4. Panaskan minyak goreng. Ambil satu sendok makan adonan, tuang melebar ke pinggir wajan agar hasilnya tipis dan renyah.\n5. Goreng hingga matang berwarna kuning kecokelatan. Angkat dan tiriskan minyaknya.\n6. Sajikan hangat dengan cabai rawit hijau.', 'bakwan_jagung.jpg', 25, 4, 'Mudah', 'admin', '- 2 buah jagung manis, pipil bijinya\n- 4 sdm tepung terigu\n- 2 sdm tepung beras\n- 1 butir telur ayam\n- 2 batang daun bawang, iris halus\n- Bumbu Halus: 3 bawang putih, 2 bawang merah, 1 sdt ketumbar, garam, gula', 0, '2025-11-28 11:28:08'),
(12, 'Perkedel Tahu Kemangi', 'Makanan', '1. Haluskan tahu putih menggunakan garpu atau ulekan sampai hancur. Sisihkan.\n2. Ulek bawang merah, bawang putih, dan cabe rawit hingga halus.\n3. Dalam wadah, campurkan tahu halus, kemangi, wortel, tepung terigu, maizena, bumbu halus, garam, kaldu jamur, dan lada bubuk. Aduk sampai rata.\n4. Ambil 1 sdm adonan, bentuk bulat lalu pipihkan sedikit.\n5. Panaskan kukusan. Beri alas daun pisang yang dioles sedikit minyak sayur. Kukus adonan tahu selama 15 menit. Angkat.\n6. Panaskan minyak goreng. Goreng perkedel tahu sampai kuning keemasan dan matang.\n7. Angkat dan tiriskan, lalu sajikan hangat.', '1764348480652_perkedel.png', 30, 3, 'Mudah', 'abcd', '- 400 gram tahu putih (1 kotak besar)\n- 2 genggam daun kemangi\n- 1 buah wortel (serut/potong kecil)\n- 2 sdm tepung terigu\n- 1 sdm tepung maizena\n- 5 siung bawang merah\n- 3 siung bawang putih\n- 8 buah cabe rawit\n- 1 sdt garam\n- 1/2 sdt kaldu jamur\n- 1/2 sdt lada bubuk\n- Minyak untuk menggoreng', 0, '2025-11-28 16:48:00');

-- --------------------------------------------------------

--
-- Struktur dari tabel `recooks`
--

CREATE TABLE `recooks` (
  `id` int(11) NOT NULL,
  `recipe_id` int(11) NOT NULL,
  `username` varchar(50) NOT NULL,
  `image` varchar(255) NOT NULL,
  `comment` text DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- --------------------------------------------------------

--
-- Struktur dari tabel `reviews`
--

CREATE TABLE `reviews` (
  `id` int(11) NOT NULL,
  `recipe_id` int(11) NOT NULL,
  `username` varchar(50) NOT NULL,
  `rating` int(11) NOT NULL,
  `comment` text DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `parent_id` int(11) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data untuk tabel `reviews`
--

INSERT INTO `reviews` (`id`, `recipe_id`, `username`, `rating`, `comment`, `created_at`, `parent_id`) VALUES
(2, 9, 'nvtsrt', 5, 'enakkk bangett dan mudah dilakukannn', '2025-11-28 06:31:23', NULL);

-- --------------------------------------------------------

--
-- Struktur dari tabel `shopping_list`
--

CREATE TABLE `shopping_list` (
  `id` int(11) NOT NULL,
  `username` varchar(50) NOT NULL,
  `item` varchar(255) NOT NULL,
  `is_checked` tinyint(1) DEFAULT 0
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data untuk tabel `shopping_list`
--

INSERT INTO `shopping_list` (`id`, `username`, `item`, `is_checked`) VALUES
(22, 'nvtsrt', '- 400 gram tahu putih (1 kotak besar)', 0);

-- --------------------------------------------------------

--
-- Struktur dari tabel `users`
--

CREATE TABLE `users` (
  `id` int(11) NOT NULL,
  `username` varchar(50) NOT NULL,
  `password` varchar(255) NOT NULL,
  `favorites` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_bin DEFAULT NULL CHECK (json_valid(`favorites`)),
  `profile_pic` varchar(255) DEFAULT 'default_user.png',
  `fullname` varchar(100) DEFAULT NULL,
  `phone` varchar(20) DEFAULT NULL,
  `xp` int(11) DEFAULT 0,
  `role` varchar(20) DEFAULT 'user'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data untuk tabel `users`
--

INSERT INTO `users` (`id`, `username`, `password`, `favorites`, `profile_pic`, `fullname`, `phone`, `xp`, `role`) VALUES
(1, 'abcd', '5994471abb01112afcc18159f6cc74b4f511b99806da59b3caf5a9c173cacfc5', '[4, 10, 11]', 'default_user.png', NULL, NULL, 50, 'admin'),
(2, 'nvtsrt', '5994471abb01112afcc18159f6cc74b4f511b99806da59b3caf5a9c173cacfc5', '[9, 2, 11, 10]', 'user_nvtsrt_1764505287508.jpg', 'Novita S', '081234567891', 10, 'user'),
(3, 'cantikmanis', '5994471abb01112afcc18159f6cc74b4f511b99806da59b3caf5a9c173cacfc5', '[]', 'default_user.png', 'cantik', '081234567891', 0, 'user');

--
-- Indexes for dumped tables
--

--
-- Indeks untuk tabel `collections`
--
ALTER TABLE `collections`
  ADD PRIMARY KEY (`id`);

--
-- Indeks untuk tabel `collection_items`
--
ALTER TABLE `collection_items`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `unique_col_item` (`collection_id`,`recipe_id`),
  ADD KEY `recipe_id` (`recipe_id`);

--
-- Indeks untuk tabel `follows`
--
ALTER TABLE `follows`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `unique_follow` (`follower_id`,`following_id`);

--
-- Indeks untuk tabel `meal_plans`
--
ALTER TABLE `meal_plans`
  ADD PRIMARY KEY (`id`),
  ADD KEY `recipe_id` (`recipe_id`);

--
-- Indeks untuk tabel `notifications`
--
ALTER TABLE `notifications`
  ADD PRIMARY KEY (`id`);

--
-- Indeks untuk tabel `recipes`
--
ALTER TABLE `recipes`
  ADD PRIMARY KEY (`id`);

--
-- Indeks untuk tabel `recooks`
--
ALTER TABLE `recooks`
  ADD PRIMARY KEY (`id`),
  ADD KEY `recipe_id` (`recipe_id`);

--
-- Indeks untuk tabel `reviews`
--
ALTER TABLE `reviews`
  ADD PRIMARY KEY (`id`),
  ADD KEY `recipe_id` (`recipe_id`);

--
-- Indeks untuk tabel `shopping_list`
--
ALTER TABLE `shopping_list`
  ADD PRIMARY KEY (`id`);

--
-- Indeks untuk tabel `users`
--
ALTER TABLE `users`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `username` (`username`);

--
-- AUTO_INCREMENT untuk tabel yang dibuang
--

--
-- AUTO_INCREMENT untuk tabel `collections`
--
ALTER TABLE `collections`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=4;

--
-- AUTO_INCREMENT untuk tabel `collection_items`
--
ALTER TABLE `collection_items`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=4;

--
-- AUTO_INCREMENT untuk tabel `follows`
--
ALTER TABLE `follows`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=19;

--
-- AUTO_INCREMENT untuk tabel `meal_plans`
--
ALTER TABLE `meal_plans`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=4;

--
-- AUTO_INCREMENT untuk tabel `notifications`
--
ALTER TABLE `notifications`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=4;

--
-- AUTO_INCREMENT untuk tabel `recipes`
--
ALTER TABLE `recipes`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=63;

--
-- AUTO_INCREMENT untuk tabel `recooks`
--
ALTER TABLE `recooks`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT untuk tabel `reviews`
--
ALTER TABLE `reviews`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=11;

--
-- AUTO_INCREMENT untuk tabel `shopping_list`
--
ALTER TABLE `shopping_list`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=23;

--
-- AUTO_INCREMENT untuk tabel `users`
--
ALTER TABLE `users`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=14;

--
-- Ketidakleluasaan untuk tabel pelimpahan (Dumped Tables)
--

--
-- Ketidakleluasaan untuk tabel `collection_items`
--
ALTER TABLE `collection_items`
  ADD CONSTRAINT `collection_items_ibfk_1` FOREIGN KEY (`collection_id`) REFERENCES `collections` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `collection_items_ibfk_2` FOREIGN KEY (`recipe_id`) REFERENCES `recipes` (`id`) ON DELETE CASCADE;

--
-- Ketidakleluasaan untuk tabel `meal_plans`
--
ALTER TABLE `meal_plans`
  ADD CONSTRAINT `meal_plans_ibfk_1` FOREIGN KEY (`recipe_id`) REFERENCES `recipes` (`id`) ON DELETE CASCADE;

--
-- Ketidakleluasaan untuk tabel `recooks`
--
ALTER TABLE `recooks`
  ADD CONSTRAINT `recooks_ibfk_1` FOREIGN KEY (`recipe_id`) REFERENCES `recipes` (`id`) ON DELETE CASCADE;

--
-- Ketidakleluasaan untuk tabel `reviews`
--
ALTER TABLE `reviews`
  ADD CONSTRAINT `reviews_ibfk_1` FOREIGN KEY (`recipe_id`) REFERENCES `recipes` (`id`) ON DELETE CASCADE;
COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
