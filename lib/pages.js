// Replace with your real domain before publishing
export const SITE_URL = 'https://example.com';

export const SEO_PAGES = {
  '': {
    page: 'grade',
    title: 'Grade Calculator – Weighted Course Grade',
    description:
      'Free weighted grade calculator for university, college and high school. Find your course grade and what you need to reach your target.',
    heading: 'Grade calculator',
    intro: 'Enter your grades and weights to see where you stand.',
    sections: [
      ['How to calculate a weighted grade', 'Multiply each grade by its weight, add the results, then divide by the total weight.'],
      ['Example', 'Grades of 92, 86, 94 and 88 with weights of 20, 25, 20 and 15 give 7190 ÷ 80 = 89.9%.'],
      ['What if my weights do not add up to 100%?', 'The result is your average on the work graded so far. The target planner uses the remaining weight.'],
      ['Can I calculate a grade without weights?', 'Yes. Leave every weight blank. Percent and letter grades then count equally, while points use total score divided by total maximum.'],
    ],
  },
  'final-grade-calculator': {
    page: 'final',
    title: 'Final Grade Calculator – What Do I Need on My Final?',
    description:
      'Find the score you need on your final exam to reach your target grade. Works with points earned or your current average.',
    heading: 'Final grade calculator',
    intro: 'Find the score you need on your final exam.',
    sections: [
      ['Using points earned', 'Subtract the points you have from your target. With 40 points, a target of 65 and a final worth 40, you need 25 out of 40, or 62.5%.'],
      ['Using your current average', 'Multiply your average by the weight completed before the final. Subtract that from your target, then divide by the final exam weight.'],
      ['What if I need more than 100%?', 'The target is not reachable without extra credit. The calculator shows the highest grade you can still get.'],
    ],
  },
  'gpa-calculator': {
    page: 'gpa',
    title: 'College GPA Calculator – University Semester GPA',
    description:
      'Calculate your university or college semester GPA from letter grades and credit hours on a 4.0 scale.',
    heading: 'College GPA calculator',
    intro: 'Enter your course grades and credits to calculate your GPA.',
    sections: [
      ['How to calculate GPA', 'Multiply each grade point by the course credits, add the results, then divide by the total credits.'],
      ['Example', 'An A in a 3-credit course and a B in a 4-credit course give 24 ÷ 7 = 3.43.'],
      ['Which GPA scale is used?', 'This calculator uses a common 4.0 scale where A and A+ are both 4.0. Your university may use different values.'],
    ],
  },
  'high-school-gpa-calculator': {
    page: 'high',
    title: 'High School GPA Calculator – Weighted & Unweighted',
    description:
      'Calculate weighted and unweighted high school GPA with regular, Honors, AP and IB courses.',
    heading: 'High school GPA calculator',
    intro: 'Calculate your weighted and unweighted GPA.',
    sections: [
      ['Weighted and unweighted GPA', 'Unweighted GPA treats all course levels the same. Weighted GPA here adds 0.5 for Honors and 1.0 for AP or IB.'],
      ['Example', 'A regular A, an Honors A and an AP B give an unweighted GPA of 3.67 and a weighted GPA of 4.17 when credits are equal.'],
      ['Do all schools weight courses this way?', 'No. Schools use different rules, so check your school policy.'],
    ],
  },
};

export function getMetadata(slug) {
  const { title, description } = SEO_PAGES[slug];
  const url = `${SITE_URL}/${slug}`;
  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: { title, description, url, type: 'website' },
  };
}