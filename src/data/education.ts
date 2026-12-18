// Your studies. While this list is empty, the Education block in the About
// section stays hidden. Add an entry like the example below and it appears.
//
// {
//   course: 'B.Tech in Computer Science and Engineering',
//   school: 'Your college or university',
//   years: '2023 – 2027',
//   note: 'CGPA 8.4',          // optional
// },

export interface Education {
  course: string;
  school: string;
  years: string;
  note?: string;
}

export const education: Education[] = [];
