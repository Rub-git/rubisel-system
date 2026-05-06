export interface Question {
  id: number;
  en: string;
  es: string;
}

export const questions: Question[] = [
  {
    id: 1,
    en: "Is there a confirmed diagnosis?",
    es: "¿Tiene un diagnóstico confirmado?"
  },
  {
    id: 2,
    en: "Is any treatment currently being administered?",
    es: "¿Hay algún tratamiento que se está administrando en estos momentos?"
  },
  {
    id: 3,
    en: "How do you feel about it?",
    es: "¿Cómo se siente acerca del tratamiento?"
  },
  {
    id: 4,
    en: "What other options have been offered?",
    es: "¿Qué otras opciones se le han hecho?"
  },
  {
    id: 5,
    en: "Are you allergic to any medications? If yes, what medication(s) and what is your reaction?",
    es: "¿Es usted alérgico(a) a algún medicamento? ¿A cuál? ¿Cuál es la reacción? ¿Alguna otra alergia?"
  },
  {
    id: 6,
    en: "Have you have any food allergies or other dietary restrictions? If yes, what?",
    es: "¿Tiene alguna alergia a la comida o alguna comida restringida? Si, ¿Cuál?"
  },
  {
    id: 7,
    en: "List any medications you are using, including psychiatric and over-the-counter medication.",
    es: "Haga una lista de los medicamentos que está tomando incluyendo psiquiátricos o comprados sin receta médica."
  },
  {
    id: 8,
    en: "Why do you think you got sick?",
    es: "¿Por qué piensa usted que se enfermó?"
  },
  {
    id: 9,
    en: "What toxic exposures have you had?",
    es: "¿A qué tipo de tóxicos usted ha estado expuesto?"
  },
  {
    id: 10,
    en: "What stress patterns were present prior to diagnosis?",
    es: "¿Qué patrones de estrés estaban presentes antes de ser diagnosticado?"
  },
  {
    id: 11,
    en: "Has your weight changed recently?",
    es: "¿Ha cambiado su peso recientemente?"
  },
  {
    id: 12,
    en: "How much water do you drink?",
    es: "¿Cuánta agua usted toma?"
  },
  {
    id: 13,
    en: "Do you exercise regularly?",
    es: "¿Se ejercita regularmente?"
  },
  {
    id: 14,
    en: "What is your work schedule?",
    es: "¿Cuál es su horario de trabajo?"
  },
  {
    id: 15,
    en: "How would you describe your quality of life?",
    es: "¿Cómo describe su calidad de vida?"
  },
  {
    id: 16,
    en: "In what particular way would you most like to see the quality of your life improve?",
    es: "¿En qué manera particular le gustaría ver que mejore su calidad de vida?"
  },
  {
    id: 17,
    en: "How you describe your eating habits?",
    es: "¿Cómo describe sus hábitos alimenticios?"
  },
  {
    id: 18,
    en: "How efficient is your digestion?",
    es: "¿Qué tan eficiente es su digestión?"
  },
  {
    id: 19,
    en: "What are your current bowel habits?",
    es: "¿Cuáles son sus hábitos de hacer del baño?"
  },
  {
    id: 20,
    en: "What are you hoping to gain from our help?",
    es: "¿Qué espera obtener de nuestra ayuda?"
  },
  {
    id: 21,
    en: "Are you looking for adjunctive support or a strictly alternative approach?",
    es: "¿Está buscando un tratamiento coadyuvante o estrictamente una forma de abordar alternativa?"
  },
  {
    id: 22,
    en: "How much can you spend out of pocket for your health per month?",
    es: "¿Cuánto puede gastar de su dinero para su salud por mes?"
  },
  {
    id: 23,
    en: "Is there anything else about you that you would like us to know in order to provide for your health care?",
    es: "¿Hay algo más acerca de usted que le gustaría que sepamos para darle cuidado a su salud?"
  }
];
