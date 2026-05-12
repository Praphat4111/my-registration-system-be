# Repository Guidelines

## Project Structure & Module Organization

This is a NestJS backend service. Application code lives in `src/`: `main.ts` bootstraps the app, `app.module.ts` wires modules, and controller/service pairs handle HTTP behavior and business logic. Unit tests sit beside source files as `*.spec.ts`, such as `src/app.controller.spec.ts`. End-to-end tests live in `test/` with Jest configuration in `test/jest-e2e.json`. Build output is generated in `dist/` and should not be edited manually.

## Build, Test, and Development Commands

Use Yarn scripts and prefix local shell commands with `rtk` in this environment.

- `rtk yarn install`: install dependencies from `yarn.lock`.
- `rtk yarn start:dev`: run the Nest server in watch mode.
- `rtk yarn build`: compile TypeScript to `dist/`.
- `rtk yarn start:prod`: run the compiled app from `dist/main`.
- `rtk yarn lint`: run ESLint with auto-fix on TypeScript files.
- `rtk yarn format`: apply Prettier to `src/**/*.ts` and `test/**/*.ts`.
- `rtk yarn test`: run unit tests.
- `rtk yarn test:e2e`: run end-to-end tests.
- `rtk yarn test:cov`: generate Jest coverage in `coverage/`.

## Coding Style & Naming Conventions

Write TypeScript using NestJS conventions: modules as `*.module.ts`, controllers as `*.controller.ts`, services as `*.service.ts`, and tests as `*.spec.ts` or `*.e2e-spec.ts`. Prefer dependency injection over manual construction. Prettier enforces single quotes and trailing commas; keep formatting tool-driven. ESLint uses `@typescript-eslint` plus Prettier integration, with explicit return types and `any` allowed by current config.

## Testing Guidelines

Jest is the test runner. Keep fast unit tests beside the code they cover in `src/`, and place HTTP-level flows in `test/`. Add or update tests for controller behavior, service logic, and any module wiring changes. Run `rtk yarn test` before submitting changes; run `rtk yarn test:e2e` when request handling or app bootstrap behavior changes.

## Commit & Pull Request Guidelines

This repository currently has no commit history, so use clear imperative commit subjects such as `Add registration service` or `Fix app bootstrap config`. Keep commits focused and include tests with behavior changes. Pull requests should summarize the change, list verification commands run, link related issues when available, and include request/response examples for API behavior changes.

## Security & Configuration Tips

Do not commit secrets, local `.env` files, generated coverage, or `dist/`. Keep runtime configuration explicit and validate new environment variables at module boundaries when they are introduced.
