const {request, call, followTheme, connect} = window.paygateBridge
const base = new URL(location.href).origin
const openTab = url => request({action: 'navigation.open_new_tab', url})
async function copy(text) {
  try {
    await Quasar.copyToClipboard(text)
    Quasar.Notify.create('Copied to clipboard!')
  } catch {
    Quasar.Dialog.create({title: 'Copy manually', message: text})
  }
}
function warn() {
  Quasar.Notify.create({
    type: 'negative',
    message: 'Request failed. Verify the details and retry.'
  })
}
const admin = {
  render: adminView,
  data() {
    return {
      wallets: [],
      paywalls: [],
      paywallsTable: {
        columns: [
          {name: 'id', align: 'left', label: 'ID', field: 'id'},
          {name: 'memo', align: 'left', label: 'Memo', field: 'memo'},
          {
            name: 'currency',
            align: 'left',
            label: 'Currency',
            field: 'currency'
          },
          {
            name: 'amount',
            align: 'right',
            label: 'Amount',
            field: 'fsat',
            sortable: true,
            sort(a, b, rowA, rowB) {
              return rowA.amount - rowB.amount
            }
          },
          {
            name: 'fiat_provider',
            align: 'left',
            label: 'Fiat Provider',
            field: 'fiat_provider',
            format: val => val && val.charAt(0).toUpperCase() + val.slice(1)
          },
          {
            name: 'remembers',
            align: 'left',
            label: 'Remember',
            field: 'remembers'
          },
          {
            name: 'date',
            align: 'left',
            label: 'Date',
            field: 'date',
            sortable: true
          }
        ],
        pagination: {
          rowsPerPage: 10
        }
      },
      formDialog: {
        show: false,
        showAdvanced: false,
        data: null
      },
      paywallTypeOptions: [
        {id: 'url', label: 'Redirect URL'},
        {id: 'file', label: 'File Download'}
      ],
      currencyOptions: [],
      fiatProviders: []
    }
  },
  computed: {
    isValidForm() {
      const url =
        this.formDialog.data.type.id === 'url'
          ? this.formDialog.data.url
          : this.formDialog.data.fileUrl

      return (
        url &&
        this.formDialog.data.amount &&
        this.formDialog.data.amount >= 0 &&
        this.formDialog.data.memo &&
        this.formDialog.data.wallet
      )
    }
  },
  methods: {
    emptyPaywall() {
      return {
        remembers: false,
        type: this.paywallTypeOptions[0],
        currency: 'sat',
        url: null,
        fileUrl: null,
        headers: []
      }
    },
    open: openTab,
    copyToClipboard: copy,
    async refresh() {
      const items = await call('/paywalls')
      this.paywalls = items.map(p => ({
        ...p,
        fsat: p.amount.toLocaleString(),
        displayUrl: base + '/ext/paygate/' + p.id,
        date: Quasar.date.formatDate(
          new Date(p.time * 1000),
          'YYYY-MM-DD HH:mm'
        )
      }))
    },
    showPaywallDialog(data) {
      this.formDialog = {
        show: true,
        data: data || this.emptyPaywall(),
        showAdvanced: false
      }
    },
    editPaywall(id) {
      const p = this.paywalls.find(row => row.id === id)
      this.showPaywallDialog({
        ...this.emptyPaywall(),
        ...p,
        type: this.paywallTypeOptions.find(t => t.id === p.kind),
        fileUrl: p.kind === 'file' ? p.url : null,
        url: p.kind === 'file' ? null : p.url,
        clear: false
      })
    },
    async save() {
      const data = this.formDialog.data
      const file = data.type.id === 'file'
      const body = {
        kind: data.type.id,
        memo: data.memo,
        description: data.description,
        wallet: data.wallet,
        remembers: data.remembers,
        currency: data.currency,
        amount: data.amount,
        fiat_provider: data.currency === 'sat' ? null : data.fiat_provider,
        url: file ? data.fileUrl : data.url
      }
      if (file && (data.clear || data.headers.length))
        body.headers = data.clear
          ? {}
          : Object.fromEntries(data.headers.map(h => [h.key, h.value]))
      await call(
        '/paywalls' + (data.id ? '/' + data.id : ''),
        data.id ? 'PUT' : 'POST',
        body
      )
      this.formDialog.show = false
      this.formDialog.data = this.emptyPaywall()
      await this.refresh()
    },
    deletePaywall(id) {
      Quasar.Dialog.create({
        message: 'Are you sure you want to delete this paywall link?',
        cancel: true
      }).onOk(async () => {
        try {
          await call('/paywalls/' + id, 'DELETE')
          await this.refresh()
        } catch {
          warn()
        }
      })
    },
    addFileHttpHeader() {
      this.formDialog.data.headers.push({key: '', value: ''})
    },
    removeFileHttpHeader(index) {
      this.formDialog.data.headers.splice(index, 1)
    },
    exportCSV() {
      const cols = this.paywallsTable.columns
      return request({
        action: 'ui.download_csv',
        filename: 'paywalls.csv',
        columns: cols.map(c => c.label),
        rows: this.paywalls.map(p => cols.map(c => String(p[c.field] ?? '')))
      })
    }
  },
  async mounted() {
    const options = await call('/options')
    this.wallets = options.wallets
    this.currencyOptions = ['sat', ...options.currencies]
    this.fiatProviders = options.providers
    await this.refresh()
  }
}
async function guest(id) {
  const gate = await call('/public/' + id)
  const port = await connect()
  const storage = (verb, value) =>
    request({action: 'storage.local.' + verb, key: 'receipt', value})
  return {
    render: publicView,
    data: () => ({
      gate,
      paywallMemo: gate.memo,
      paywallDescription: gate.description,
      paywallCurrency: gate.currency,
      paywallFiat: gate.fiat_provider,
      paywallAmount: gate.amount,
      userAmount: gate.amount,
      paymentReq: null,
      hash: null,
      receipt: null,
      loading: false,
      checking: false,
      file: false,
      versioned: false,
      version: '',
      downloading: false,
      redirectUrl: null,
      fiat: false
    }),
    computed: {
      formattedAmount() {
        return (
          gate.amount.toLocaleString() +
          ' ' +
          (gate.currency === 'sat' ? 'sats' : gate.currency)
        )
      }
    },
    methods: {
      open: openTab,
      copyText: copy,
      cancelPayment() {
        this.stop()
        this.paymentReq = this.hash = this.receipt = null
      },
      stop() {
        clearInterval(this.timer)
        if (this.hash)
          request({
            action: 'payment.unsubscribe',
            subscriptionId: this.hash
          }).catch(() => {})
      },
      async createInvoice(fiat = false) {
        if (this.loading || this.paymentReq) return
        this.loading = true
        try {
          const data = await call('/paywalls/invoice/' + id, 'POST', {
            amount: this.userAmount,
            pay_in_fiat: fiat
          })
          this.paymentReq = data.payment_request
          this.fiat = data.fiat
          this.hash = data.payment_hash
          this.receipt = data.receipt
          this.timer = setInterval(() => this.check().catch(warn), 4000)
          await request({
            action: 'payment.subscribe',
            subscriptionId: this.hash,
            paymentHash: this.hash
          }).catch(() => {})
          await this.check()
        } finally {
          this.loading = false
        }
      },
      async download() {
        if (!this.receipt || !this.file || this.downloading) return
        this.downloading = true
        try {
          await call('/attachment/' + id, 'POST', {
            ...this.receipt,
            version: this.versioned ? this.version : undefined
          })
        } catch {
          Quasar.Notify.create({
            type: 'negative',
            message: 'Download failed. Check the version and receipt or use the range client.'
          })
        } finally {
          this.downloading = false
        }
      },
      async check() {
        if (this.checking || !this.receipt) return
        this.checking = true
        const current = this.receipt
        try {
          const result = await call(
            '/paywalls/check_invoice/' + id,
            'POST',
            current
          )
          if (current !== this.receipt || !result.paid) return
          this.stop()
          this.redirectUrl = result.url
          this.versioned = result.versioned
          this.file = result.file
          if (result.remembers) await storage('set', JSON.stringify(current))
        } finally {
          this.checking = false
        }
      },
      onEvent({data}) {
        if (
          data?.type === 'lnbits-extension:event' &&
          data.event === 'payment.settled' &&
          data.paymentHash === this.hash
        )
          this.check().catch(warn)
      }
    },
    async mounted() {
      port.addEventListener('message', this.onEvent)
      if (!gate.remembers) return
      this.loading = true
      try {
        const {value} = await storage('get')
        if (value) {
          this.receipt = JSON.parse(value)
          await this.check()
        }
      } catch {
        Quasar.Notify.create('Unable to verify your stored receipt.')
      } finally {
        this.loading = false
      }
    },
    beforeUnmount() {
      this.stop()
      port.removeEventListener('message', this.onEvent)
    }
  }
}
async function start() {
  const context = await request({action: 'context'})
  const app = Vue.createApp(
    context.public ? await guest(context.routeParams.gate_id) : admin
  )
  app.use(Quasar, {plugins: {Notify: Quasar.Notify, Dialog: Quasar.Dialog}})
  app.component('lnbits-qrcode', {
    props: ['value'],
    render() {
      return Vue.h(QrcodeVue.default, {value: this.value, size: 300, margin: 4})
    }
  })
  app.config.errorHandler = warn
  await followTheme()
  app.mount('#paygate')
}
start().catch(() => {
  document.querySelector('#paygate').textContent = 'Paywall unavailable.'
})
