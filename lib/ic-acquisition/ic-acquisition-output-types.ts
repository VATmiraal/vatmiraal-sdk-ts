import type { Labels, Reference } from '../common/reference-types';
import type {
	DenialCondition,
	DeterminationError,
	Grid,
	Justification,
	Obligation
} from '../analysis/tax-grid-output-types';

/** The Intervat form an IC acquisition maps to: the own-procedure art. 25ter path, or form 625/629. */
export const IC_FORMS = ['own_procedure', 'form625', 'form629'] as const;
export type Form = (typeof IC_FORMS)[number];

/** The art. 25ter taxability verdict carried by the own procedure. */
export interface Taxability {
	taxability: string;
	references: Reference[];
	labels: Labels;
}

/** The ground of an IC acquisition: the own procedure's taxability verdict, or the legal
 * justification behind form 625/629. */
export type IcJustification = Taxability | Justification;

/** An incoming case that failed and the conditions that blocked it. */
export interface DeniedCase {
	case: string;
	conditions: DenialCondition[];
}

/** A top-level reason there is no IC acquisition, with its message. */
export interface BareReason {
	reason: string;
	labels: Labels;
}

/** One reason there is no IC acquisition: a denied case or a bare reason. */
export type IcReason = DeniedCase | BareReason;

/** An IC acquisition the declarant must declare. */
export interface AcquisitionSolution {
	variables: Record<string, unknown>;
	outcome: 'ic_acquisition';
	form: Form;
	grids: Grid[];
	justification: IcJustification;
	obligations: Obligation[];
}

/** A transaction with no IC acquisition to declare, with the reasons why. */
export interface NoAcquisitionSolution {
	variables: Record<string, unknown>;
	outcome: 'no_ic_acquisition';
	reasons: IcReason[];
}

/** A rejected IC acquisition; `justification` is present only for a `vat_mismatch`. */
export interface InvalidIcSolution {
	variables: Record<string, unknown>;
	outcome: 'invalid';
	error: DeterminationError;
	justification?: Justification;
}

/** One IC-acquisition outcome, discriminated by `outcome`. */
export type IcAcquisitionSolution = AcquisitionSolution | NoAcquisitionSolution | InvalidIcSolution;
