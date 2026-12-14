// Base URL: https://http-api-1.zavhorodnii.org
// Docs:     https://http-api-1.zavhorodnii.org/doc

const LIMIT = 3
function getToken(){
  return localStorage.getItem("token")
}

function setToken(token){
  localStorage.setItem("token", token)
}

function clearToken(){
  localStorage.removeItem("token")
}

function decodePayload(token) {
  try {
    const base64Url = token.split('.')[1];
    const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
    const jsonPayload = decodeURIComponent(window.atob(base64).split('').map(function(c) {
      return '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2);
    }).join(''));

    return JSON.parse(jsonPayload);
  } catch {
    return null
  }
}

const loginSection = document.querySelector('#login-section')
const appSection = document.querySelector('#app')
const userName = document.querySelector('#user-name')
const loginInput = document.querySelector('#login')
const passwordInput = document.querySelector('#password')
const loginError = document.querySelector('#login-error')
const logoutBtn = document.querySelector("#logout-btn")

function showLogin() {
  appSection.hidden = true
  loginSection.hidden = false
  loginError.hidden = true
}

function showApp(payload) {
  userName.textContent = payload.login
  loginSection.hidden = true
  appSection.hidden = false
}

const loginForm = document.querySelector('#login-btn')

logoutBtn.addEventListener("click", () => {
  clearToken()
  showLogin()
})


loginForm.addEventListener('click', async (event) => {
  event.preventDefault()
  const login = loginInput.value
  const password = passwordInput.value

  const response = await fetch('/auth', {
    method: 'POST',
    headers: {'Content-Type': 'application/json'},
    body: JSON.stringify({ login: login, password: password })
  })

  if(!response.ok){
    loginError.textContent = 'Login error'
    loginError.hidden = false
    return
  }

  const { token } = await response.json()

  setToken(token)

  showApp(decodePayload(token))

  loadCatalog()
})

let currentPage = 1

const productList = document.querySelector('.product-list')
const [prevBtn, nextBtn] = document.querySelectorAll('#pagination .btn')

async function getProducts(pageNumber = 1, pageLimit = LIMIT){
  const url = `/api/products?page=${pageNumber}&limit=${pageLimit}`
  const response = await fetch(url, {headers: {Authorization: `Bearer ${getToken()}`} })

  if (response.status === 401) {
    clearToken()
    showLogin()
    throw new Error('Unauthorized')
  }

  const {data, pagination} = await response.json()

  return {data, pagination}
}

function createSpec(info, value) {
  const sku = document.createElement('div')

  const rating = document.createElement('dt')
  rating.innerText = info

  const weight = document.createElement('dd')
  weight.innerText = value

  sku.appendChild(rating)
  sku.appendChild(weight)

  return sku
}

function createCatalogElement(product) {
  const productEl = document.createElement('li')
  if(product.is_featured === 1) {
    productEl.className = 'product featured'
  } else if (product.stock_quantity <= product.min_stock_level) {
    productEl.className = 'product low-stock'
  }
  else {
    productEl.className = 'product'
  }
  

  const productThumb = document.createElement('div')
  productThumb.className = 'product-thumb'
  productEl.appendChild(productThumb)

  const productInfo = document.createElement('div')
  productInfo.className = 'product-info'
  productEl.appendChild(productInfo)

  const productTop = document.createElement('div')
  productTop.className = 'product-top'
  productInfo.appendChild(productTop)

  const productTitle = document.createElement('h2')
  productTitle.innerText = `${product.name}`
  productTitle.className = 'product-title'
  productTop.appendChild(productTitle)

  if(product.is_featured === 1){
    const label = document.createElement('span')
    label.innerText = `Featured`
    label.className = 'label label-featured'
    productTop.appendChild(label)
  } else if (product.sale_price) {
    const label = document.createElement('span')
    const discount = Math.round((1 - product.sale_price / product.price) * 100)
    label.innerText = `-${discount}%`
    label.className = 'label label-sale'
    productTop.appendChild(label)
  }

  const productDesc = document.createElement('p')
  productDesc.innerText = `${product.description}`
  productDesc.className = 'product-desc'
  productInfo.appendChild(productDesc)

  const productSpecs = document.createElement('dl')
  productSpecs.className = 'product-specs'
  productInfo.appendChild(productSpecs)

  productSpecs.appendChild(createSpec('SKU', product.sku))
  const sku = document.createElement('div')
  const rating = document.createElement('dt')
  rating.innerText = 'Rating'
  const weight = document.createElement('dd')
  weight.innerText = `${product.rating_average} / 5 (${product.rating_count})`
  sku.appendChild(rating)
  sku.appendChild(weight)
  productSpecs.appendChild(sku)
  productSpecs.appendChild(createSpec('Weight', product.weight))

  const productSide = document.createElement('div')
  productSide.className = 'product-side'
  productEl.appendChild(productSide)

  const price = document.createElement('p')
  price.className = 'price'
  productSide.appendChild(price)

  if(product.sale_price) {
    const salePrice= document.createElement('span')
    salePrice.className = 'sale'
    salePrice.innerText = `$${product.sale_price}`
    price.appendChild(salePrice)

    const oldPrice = document.createElement('span')
    oldPrice.className = 'old-price'
    oldPrice.innerText = `$${product.price}`
    price.appendChild(oldPrice)
  } else {
    price.innerText = `$${product.price}`
  }

  const stock = document.createElement('p')
  if(product.stock_quantity <= product.min_stock_level) {
    stock.className = 'stock low'
    stock.innerText = `Low stock  · ${product.stock_quantity} pcs`
    productSide.appendChild(stock)
  } 

  const button = document.createElement('button')
  button.className = 'btn btn-primary'
  button.innerText = 'Add to wishlist'
  productSide.appendChild(button)

  return productEl
}


async function loadCatalog() {
  const {data, pagination} = await getProducts(currentPage)

  const fragment = new DocumentFragment()

  for(const product of data){
    const productEl = createCatalogElement(product)

    fragment.appendChild(productEl)
  }

  const pageInfo = document.querySelector('.page-info')

  pageInfo.innerText = `${pagination.page} / ${pagination.totalPages}`

  prevBtn.disabled = !pagination.hasPrev
  nextBtn.disabled = !pagination.hasNext
  productList.replaceChildren(fragment)
}

async function onPrevButtonClicked() {
  if(currentPage <= 1) {
    return
  }
  currentPage -= 1

  await loadCatalog()
}

async function onNextButtonClicked() {
  currentPage += 1
  console.log(currentPage)

  await loadCatalog()
}

function init() {
  prevBtn.addEventListener('click', onPrevButtonClicked)
  nextBtn.addEventListener('click', onNextButtonClicked)
}



async function main() {
  init()

  const token = getToken()

  if (!token) {
    showLogin()
    return
  }

  const payload = decodePayload(token)

  if (!payload) {
    clearToken()
    showLogin()
    return
  }

  showApp(payload)
  loadCatalog()
}


main()