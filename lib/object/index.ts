export {
	fetchCategories,
	fetchObject,
	fetchObjects,
	fetchObjectsByCategory,
	fetchObjectsByProperty,
	fetchProperties
} from './object';
export type { ObjectRecord, PropertyDomain, PropertySpec } from './object-types';
export {
	isObjectRecord,
	isObjectRecordArray,
	isPropertyDomain,
	isPropertySpec,
	isPropertySpecArray
} from './object-guards';
