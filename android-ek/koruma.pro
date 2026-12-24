
# --- Ezan uygulaması: kod küçültme (R8) kuralları ---
# Kendi sınıflarımız (ana ekran kutusu ve eklenti) olduğu gibi kalsın.
-keep class tv.dukkan.borckaza.** { *; }
# Çökme raporlarında satır numarası görünsün.
-keepattributes SourceFile,LineNumberTable
-renamesourcefileattribute SourceFile
