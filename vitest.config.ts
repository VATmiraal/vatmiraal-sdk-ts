import { defineConfig } from 'vitest/config';

export default defineConfig({
	test: {
		environment: 'node',
		include: ['test/**/*.spec.ts'],
		// Frozen until the backend re-adds the LLM routes; kept in the tree but not run.
		exclude: ['test/inference/**', 'test/invoice/**', '**/node_modules/**'],
		coverage: {
			provider: 'v8',
			include: ['lib/**'],
			exclude: ['lib/inference/**', 'lib/invoice/**'],
			thresholds: {
				statements: 100,
				branches: 100,
				functions: 100,
				lines: 100
			}
		}
	}
});
