export { analyzeIcAcquisition } from './ic-acquisition';
export type { IcAcquisitionLine } from './ic-acquisition';
export type { ReqIcAcquisition } from './ic-acquisition-input-types';
export type {
	AcquisitionSolution,
	BareReason,
	DeniedCase,
	Form,
	IcAcquisitionSolution,
	IcJustification,
	IcReason,
	InvalidIcSolution,
	NoAcquisitionSolution,
	Taxability
} from './ic-acquisition-output-types';
export { IC_FORMS } from './ic-acquisition-output-types';
export {
	isAcquisitionSolution,
	isBareReason,
	isDeniedCase,
	isIcAcquisitionSolution,
	isIcJustification,
	isIcReason,
	isInvalidIcSolution,
	isNoAcquisitionSolution,
	isTaxability
} from './ic-acquisition-output-guards';
export { icAcquisition, isSafeIcAcquisition } from './safe';
