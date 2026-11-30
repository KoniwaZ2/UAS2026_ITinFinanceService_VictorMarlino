insert into menu (kode, nama_id, nama_en, ket_id, ket_en, harga, kategori, sub, jenis, foto) values
  ('MKN-001', 'Ayam Goreng Kremes', 'Fried Chicken with Kremes', 'Ayam ungkep bumbu kuning, taburan kremes, sambal terasi.', 'Turmeric-braised chicken, crispy flakes, shrimp paste sambal.', 24000, 'makanan', 'ayam', 'goreng', '/menu/ayam-kremes.jpg'),
  ('MKN-002', 'Ayam Bakar Rujak', 'Rujak Grilled Chicken', 'Dibakar dengan bumbu rujak yang pedas manis.', 'Grilled with a sweet and spicy rujak glaze.', 26000, 'makanan', 'ayam', 'bakar', '/menu/ayam-bakar.jpg'),
  ('MKN-003', 'Paket Ayam Komplit', 'Full Chicken Set', 'Ayam goreng, tahu, tempe, dan ati.', 'Fried chicken, tofu, tempeh and liver.', 32000, 'makanan', 'ayam', 'goreng', '/menu/ayam-lalapan.jpg'),
  ('MKN-004', 'Sop Ayam', 'Chicken Soup', 'Kuah kaldu bening, daun bawang, disajikan hangat.', 'Clear broth with spring onion, served warm.', 22000, 'makanan', 'ayam', 'sop', '/menu/sop-ayam.jpg'),
  ('MKN-005', 'Tempe Goreng', 'Fried Tempeh', 'Tiga potong, bumbu bawang ketumbar.', 'Three pieces, garlic and coriander.', 7000, 'makanan', 'pendamping', null, '/menu/tempe.jpg'),
  ('MKN-006', 'Tahu Crispy', 'Crispy Tofu', 'Tahu potong dadu berbalut tepung renyah.', 'Diced tofu in a crunchy coating.', 9000, 'makanan', 'pendamping', null, '/menu/tahu.jpg'),
  ('MKN-007', 'Sambal dan Lalapan', 'Sambal and Raw Greens', 'Timun, kemangi, tomat, sambal dadak.', 'Cucumber, basil, tomato, fresh sambal.', 8000, 'makanan', 'pendamping', null, '/menu/sambal.jpg'),
  ('MNM-001', 'Es Teh Manis', 'Sweet Iced Tea', 'Teh melati, gula cair, es batu.', 'Jasmine tea, syrup, ice.', 6000, 'minuman', null, null, '/menu/es-teh.jpg'),
  ('DST-001', 'Es Cendol', 'Iced Cendol', 'Cendol pandan, santan, gula aren.', 'Pandan jelly, coconut milk, palm sugar.', 12000, 'dessert', null, null, '/menu/es-cendol.jpg'),
  ('DST-002', 'Pisang Goreng', 'Fried Banana', 'Pisang matang digoreng berbalut tepung.', 'Ripe banana fried in batter.', 10000, 'dessert', null, null, '/menu/pisang-goreng.jpg');

-- kode_qr dibangkitkan oleh default kolom.
insert into meja (no) values (1), (2), (3), (4), (5), (6), (7), (8);
