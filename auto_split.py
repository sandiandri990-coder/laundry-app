import os
import re
from pypdf import PdfReader, PdfWriter
try:
    from docx2pdf import convert
except ImportError:
    pass

def split_pdf(input_pdf_path, output_dir, split_config):
    reader = PdfReader(input_pdf_path)
    total_pages = len(reader.pages)
    
    if not os.path.exists(output_dir):
        os.makedirs(output_dir)
        
    for item in split_config:
        start_page = item['awal']
        end_page = item['akhir']
        prefix = item['nama']
        
        writer = PdfWriter()
        
        for i in range(start_page - 1, end_page):
            if i < total_pages:
                writer.add_page(reader.pages[i])
                
        output_filename = f"{prefix}.pdf"
        output_path = os.path.join(output_dir, output_filename)
        
        with open(output_path, "wb") as f:
            writer.write(f)
            
        print(f" -> Menyimpan: {output_filename} (Hal: {start_page} - {end_page})")

def detect_sections(pdf_path):
    print("\n[INFO] Membaca teks dokumen untuk mendeteksi Bab otomatis (harap tunggu)...")
    reader = PdfReader(pdf_path)
    total_pages = len(reader.pages)
    
    targets = [
        ("BAB 1", r'\bBAB\s+(1|I)\b'),
        ("BAB 2", r'\bBAB\s+(2|II)\b'),
        ("BAB 3", r'\bBAB\s+(3|III)\b'),
        ("BAB 4", r'\bBAB\s+(4|IV)\b'),
        ("BAB 5", r'\bBAB\s+(5|V)\b'),
        ("DAFTAR PUSTAKA", r'\bDAFTAR PUSTAKA\b'),
        ("LAMPIRAN", r'\bLAMPIRAN\b')
    ]
    
    found_pages = {}
    
    for i in range(total_pages):
        page = reader.pages[i]
        text = page.extract_text()
        if not text:
            continue
            
        text_upper = text.upper()
        # Hindari mendeteksi tulisan di "Daftar Isi" yang biasanya memiliki banyak titik
        if '.....' in text_upper:
            continue
            
        # Periksa beberapa baris pertama saja untuk menghindari teks di tengah paragraf
        lines = text_upper.split('\n')[:10]
        header_text = " ".join(lines)
        
        for name, pattern in targets:
            if name not in found_pages:
                if re.search(pattern, header_text):
                    found_pages[name] = i + 1
                    
    config = []
    sorted_sections = sorted([(name, page) for name, page in found_pages.items()], key=lambda x: x[1])
    
    # Cover & Halaman Awal
    if sorted_sections:
        first_section_page = sorted_sections[0][1]
        if first_section_page > 1:
            config.append({
                "nama": "01_Cover_dan_Halaman_Awal",
                "awal": 1,
                "akhir": first_section_page - 1
            })
            
    for idx, (name, start_page) in enumerate(sorted_sections):
        if idx + 1 < len(sorted_sections):
            end_page = sorted_sections[idx+1][1] - 1
        else:
            end_page = total_pages
            
        safe_name = name.replace(" ", "_")
        prefix = f"{idx+2:02d}_{safe_name}"
        
        config.append({
            "nama": prefix,
            "awal": start_page,
            "akhir": end_page
        })
        
    return config, total_pages

def edit_config_interaktif(config, total_pages):
    while True:
        print("\n=== HASIL DETEKSI HALAMAN OTOMATIS ===")
        for i, item in enumerate(config):
            print(f"[{i+1}] {item['nama']} (Hal: {item['awal']} - {item['akhir']})")
        print("======================================")
        
        pilihan = input("\nApakah ada halaman yang salah dan ingin diubah? (y/t): ").strip().lower()
        if pilihan == 't':
            break
        elif pilihan == 'y':
            try:
                idx = int(input("Masukkan nomor bagian yang ingin diedit (misal: 1): ")) - 1
                if 0 <= idx < len(config):
                    print(f"\nMengedit: {config[idx]['nama']}")
                    awal_baru = input(f"Halaman awal baru (sebelumnya {config[idx]['awal']}): ")
                    akhir_baru = input(f"Halaman akhir baru (sebelumnya {config[idx]['akhir']}): ")
                    
                    if awal_baru.strip(): config[idx]['awal'] = int(awal_baru)
                    if akhir_baru.strip(): config[idx]['akhir'] = int(akhir_baru)
                    
                    print("Berhasil diubah!\n")
                else:
                    print("Nomor tidak valid.")
            except ValueError:
                print("Input harus berupa angka.")
                
    return config

if __name__ == "__main__":
    file_input = input("\nMasukkan lokasi / nama file dokumen (misal: skripsi.pdf): ").strip()
    
    if not os.path.exists(file_input):
        print(f"\n[Error] File '{file_input}' tidak ditemukan!")
        exit()
        
    if file_input.lower().endswith('.docx'):
        print("[INFO] File DOCX terdeteksi. Mengkonversi ke PDF dulu...")
        pdf_path = file_input.replace('.docx', '.pdf')
        convert(file_input, pdf_path)
        file_input = pdf_path
        print("[INFO] Konversi selesai.")
        
    folder_output = input("Masukkan nama folder hasil (biarkan kosong untuk default 'Hasil_Split'): ").strip()
    if not folder_output:
        folder_output = "Hasil_Split"
        
    config, total_pages = detect_sections(file_input)
    
    if not config:
        print("\n[Peringatan] Deteksi otomatis gagal menemukan Bab. Mungkin format teks tidak standar.")
        # Bisa tambah fitur manual di sini jika mau
        exit()
        
    # Berikan kesempatan user untuk mengedit secara manual
    config = edit_config_interaktif(config, total_pages)
    
    print("\n[INFO] Memulai pemotongan PDF...")
    split_pdf(file_input, folder_output, config)
    print("\n[INFO] Selesai! Cek folder hasil.")
