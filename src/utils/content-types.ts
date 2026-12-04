/** Reserved domains only: no collections, routes or public records are created here. */
export type FutureContentKind =
 | 'services' | 'universities' | 'colleges' | 'programs' | 'subjects'
 | 'countries' | 'authors' | 'teacher-resources' | 'school-resources'
 | 'tools' | 'templates' | 'glossary' | 'categories' | 'trust-pages'
 | 'educational-resources';
export interface FutureContentReference { kind: FutureContentKind; id: string }
