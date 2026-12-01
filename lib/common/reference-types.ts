/** A structured legal citation; empty components are left as empty strings by the source. */
export interface Reference {
	article: string;
	paragraph: string;
	section: string;
	subsection: string;
	book: string;
	note: string;
}

/** A piece of text translated into the three supported languages. */
export interface Labels {
	nl: string;
	fr: string;
	en: string;
}
