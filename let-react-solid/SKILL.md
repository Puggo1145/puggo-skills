---
name: let-react-solid
description: Apply SOLID to React components. Use when writing or refactoring a component, splitting an oversized one, shaping props or Context, wrapping an existing component, or deciding where data fetching lives.
---

# Let React SOLID

Five structural principles for React components. Each one names a **smell** to look for and the **fix** that resolves it.

## Applying

Work through the five principles against every component you write or touch. A component is done when each principle has been checked against it and either holds or has been fixed.

Priority when time is short: **SRP** and **DIP** carry the most weight — they decide whether the component can be tested and maintained. **OCP** comes next. **LSP** and **ISP** matter most in shared component libraries.

## SRP — Single Responsibility

A component does one thing. Data fetching, state orchestration, and presentation live in separate units.

**Smell**: the component runs past ~150 lines; its name contains "And"; a styling change and an API change both land in the same file.

**Fix**: pull data into a hook, keep the view pure, and let a thin container join them.

```jsx
function useUsers(filter) { /* fetching + caching */ }

function UserListView({ users }) { /* pure presentation */ }

function UserList({ filter }) {
  return <UserListView users={useUsers(filter)} />;
}
```

## OCP — Open/Closed

Extend a component through props, `children`, and slots; leave its body closed to edits when a new variant arrives.

**Smell**: a `type`/`variant` string threaded through a growing `if` ladder, where each new case edits the component.

**Fix**: expose composition points, or map variants to data.

```jsx
function Card({ header, footer, children }) {
  return <section>{header}{children}{footer}</section>;
}

const TONE = { danger: 'bg-red-600', ghost: 'bg-transparent' };
function Button({ tone = 'ghost', ...rest }) {
  return <button className={TONE[tone]} {...rest} />;
}
```

## LSP — Liskov Substitution

A wrapper is usable everywhere the wrapped component is. It honors the same contract: props pass through, `ref` forwards, `disabled` and handlers keep their meaning.

**Smell**: the wrapper accepts `onClick` and swallows it; it drops `ref`; it silently overrides `type` or `disabled`.

**Fix**: forward the ref and spread the rest, layering additions on top.

```jsx
const SearchInput = forwardRef((props, ref) => (
  <Input ref={ref} {...props} icon={<SearchIcon />} />
));
```

## ISP — Interface Segregation

A component declares exactly the props it reads. Split wide Contexts into narrow ones.

**Smell**: `<UserAvatar user={user} />` reading only two fields; one `AppContext` holding theme, auth, and cart, re-rendering every consumer on any change.

**Fix**: name the fields, and give each concern its own Context.

```jsx
<UserAvatar name={user.name} src={user.avatarUrl} />

// ThemeContext, AuthContext, CartContext — separate providers
```

## DIP — Dependency Inversion

A component depends on an abstraction it is handed, not on a concrete client. `fetch`, `axios`, `localStorage`, and vendor SDKs sit behind a hook, a Context, or an injected prop.

**Smell**: `axios.get('/api/users')` inline in the component body; a test that needs a network mock to render a list.

**Fix**: depend on a hook with an injectable default.

```jsx
function UserList({ useUsers = useUsersFromApi }) {
  const users = useUsers();          // tests pass their own
  return <UserListView users={users} />;
}
```
