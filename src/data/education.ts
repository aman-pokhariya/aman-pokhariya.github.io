// Your studies, shown in the About section in this order. While the list is
// empty, the Education block stays hidden. Keep it the same as in
// resume/resume.html.

export interface Education {
  course: string;
  school: string;
  years: string;
  note?: string;
}

export const education: Education[] = [
  {
    course: '4-year undergraduate programme in Computer Science',
    school: 'Scaler School of Technology, Bengaluru',
    years: '2025 – 2029',
  },
  {
    course: 'BS in Data Science and Applications',
    school: 'Indian Institute of Technology Madras, online',
    years: 'In progress',
    note: 'Diploma level', // optional second line
  },
];
