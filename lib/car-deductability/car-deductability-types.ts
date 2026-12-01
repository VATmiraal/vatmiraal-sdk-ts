import type { CarRegime } from '../common/domain-types';
import type { Reference } from '../common/reference-types';

/** A deductability method. */
export type CarDeductabilityMethod = string;

/** A single value in a list of recognised regimes or methods. */
export interface CarDeductabilityValue {
	value: string;
}

/** A vehicle regime and method with the input names the method requires. */
export interface CarDeductabilitySchema {
	regime: CarRegime;
	method: CarDeductabilityMethod;
	inputs: string[];
}

/** A deduction method and the integer inputs it carries; only the inputs its schema allows are set. */
export interface DeductionMethod {
	kind: CarDeductabilityMethod;
	home_work_km?: number;
	total_km?: number;
	days_in_use?: number;
	business_km?: number;
}

/** A request to compute a vehicle's deductibility. */
export interface CarDeductabilityRequest {
	regime: CarRegime;
	method: DeductionMethod;
}

/** A computed car deductibility outcome. */
export interface CarDeductability {
	regime: CarRegime;
	method: DeductionMethod;
	percentage: number;
	reference: Reference;
}

/** The deductibility computation result; `not_applicable` is true when no outcome applies. */
export interface CarDeductabilityResponse {
	results: CarDeductability[];
	not_applicable: boolean;
}
