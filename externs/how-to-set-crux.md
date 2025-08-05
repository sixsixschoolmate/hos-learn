```sh
cd externs
git submodule add https://git.byoryn.cn/ms/crux crux

cd externs/crux
npm install -g yarn

yarn config set proxy http://127.0.0.1:7890
yarn config set https-proxy http://127.0.0.1:7890

yarn install
yarn build
```

```json
{
  "dependencies": {
    "crux": "file:../externs/crux"
  }
}
```
