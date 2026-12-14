export const examples={
 basic:`Simulant_na() {
    /// First SALIN-Z program
    int edad = 20
    isulat("Maligayang pag-aaral ng SALIN-Z!")
    isulat("Edad:", edad)
    tapos_na()
}`,
 condition:`Simulant_na() {
    int edad = 20

    kung (edad >= 18) {
        isulat("Maaari nang bumoto")
    } kung_hindi {
        isulat("Hindi pa maaaring bumoto")
    }

    isulat("Maligayang pag-aaral ng SALIN-Z!")
    tapos_na()
}`,
 types:`Simulant_na() {
    int edad = 20
    float grado = 95.5
    double average = 96.789
    char letra = 'A'
    palagian int LIMIT = 100

    isulat("Edad:", edad)
    isulat("Grado:", grado)
    isulat("Average:", average)
    isulat("Character:", letra)
    isulat("Limit:", LIMIT)
    tapos_na()
}`,
 math:`Simulant_na() {
    int una = 12
    int ikalawa = 5
    isulat("Addition:", una + ikalawa)
    isulat("Subtraction:", una - ikalawa)
    isulat("Multiplication:", una * ikalawa)
    isulat("Division:", una / ikalawa)
    isulat("Modulo:", una % ikalawa)
    tapos_na()
}`,
 while:`Simulant_na() {
    int bilang = 1
    habang (bilang <= 5) {
        isulat("Bilang:", bilang)
        bilang += 1
    }
    tapos_na()
}`,
 for:`Simulant_na() {
    para (int i = 1; i <= 5; i += 1) {
        isulat("Iteration:", i)
    }
    tapos_na()
}`,
 doWhile:`Simulant_na() {
    int bilang = 1
    gawin {
        isulat("Do-while:", bilang)
        bilang += 1
    } habang (bilang <= 3)
    tapos_na()
}`,
 switch:`Simulant_na() {
    int pagpili = 2
    piliin (pagpili) {
        kaso 1:
            isulat("Pinili ang una")
            putulin
        kaso 2:
            isulat("Pinili ang ikalawa")
            putulin
        kaso 3:
            isulat("Pinili ang ikatlo")
            putulin
    }
    tapos_na()
}`,
 breakContinue:`Simulant_na() {
    para (int i = 1; i <= 8; i += 1) {
        kung (i == 3) {
            ituloy
        }
        kung (i == 6) {
            putulin
        }
        isulat(i)
    }
    tapos_na()
}`
};
export const defaultProgram=examples.condition;
