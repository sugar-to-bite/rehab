export const fields = {
  address: { label:"Indirizzo", max:200 },
  phone: { label:"Telefono", max:30 },
  whatsapp: { label:"WhatsApp", max:30 },
  email: { label:"Email", max:254 },
  website: { label:"Sito web", max:300 },
  hours: { label:"Orari di apertura", max:400 },
};
export type Field = keyof typeof fields;
export const keys = Object.keys(fields) as Field[];
export type Contacts = Record<Field,string|null> & {revision:string};
