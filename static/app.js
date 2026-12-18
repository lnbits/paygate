const adminView = (()=>{
const { createTextVNode: _createTextVNode, resolveComponent: _resolveComponent, withCtx: _withCtx, createVNode: _createVNode, createElementVNode: _createElementVNode, renderList: _renderList, Fragment: _Fragment, openBlock: _openBlock, createElementBlock: _createElementBlock, toDisplayString: _toDisplayString, createBlock: _createBlock, withModifiers: _withModifiers, createSlots: _createSlots, createCommentVNode: _createCommentVNode, resolveDirective: _resolveDirective, withDirectives: _withDirectives } = Vue

const _hoisted_1 = { class: "owner row q-col-gutter-md" }
const _hoisted_2 = { class: "col-12 col-md-8 col-lg-7 q-gutter-y-md" }
const _hoisted_3 = { class: "row items-center no-wrap q-mb-md" }
const _hoisted_4 = { class: "col-auto" }
const _hoisted_5 = { class: "col-12 col-md-4 col-lg-5 q-gutter-y-md" }
const _hoisted_6 = { key: 1 }
const _hoisted_7 = { key: 2 }
const _hoisted_8 = { class: "row q-mb-sm" }
const _hoisted_9 = { class: "col-1" }
const _hoisted_10 = { class: "row q-ml-md q-mb-sm q-mt-sm" }
const _hoisted_11 = { class: "col-12" }
const _hoisted_12 = { class: "row q-mb-sm q-ml-md" }
const _hoisted_13 = { class: "col-5" }
const _hoisted_14 = { class: "col-5" }
const _hoisted_15 = { class: "col-2" }
const _hoisted_16 = { key: 3 }
const _hoisted_17 = { class: "row q-mt-lg" }

return function render(_ctx, _cache) {
  const _component_q_btn = _resolveComponent("q-btn")
  const _component_q_card_section = _resolveComponent("q-card-section")
  const _component_q_card = _resolveComponent("q-card")
  const _component_q_th = _resolveComponent("q-th")
  const _component_q_tr = _resolveComponent("q-tr")
  const _component_q_tooltip = _resolveComponent("q-tooltip")
  const _component_q_td = _resolveComponent("q-td")
  const _component_q_table = _resolveComponent("q-table")
  const _component_q_separator = _resolveComponent("q-separator")
  const _component_q_expansion_item = _resolveComponent("q-expansion-item")
  const _component_q_list = _resolveComponent("q-list")
  const _component_q_select = _resolveComponent("q-select")
  const _component_q_input = _resolveComponent("q-input")
  const _component_q_icon = _resolveComponent("q-icon")
  const _component_q_banner = _resolveComponent("q-banner")
  const _component_q_checkbox = _resolveComponent("q-checkbox")
  const _component_q_toggle = _resolveComponent("q-toggle")
  const _component_q_item_section = _resolveComponent("q-item-section")
  const _component_q_item_label = _resolveComponent("q-item-label")
  const _component_q_item = _resolveComponent("q-item")
  const _component_q_form = _resolveComponent("q-form")
  const _component_q_dialog = _resolveComponent("q-dialog")
  const _directive_close_popup = _resolveDirective("close-popup")

  return (_openBlock(), _createElementBlock("div", _hoisted_1, [
    _createElementVNode("div", _hoisted_2, [
      _createVNode(_component_q_card, null, {
        default: _withCtx(() => [
          _createVNode(_component_q_card_section, null, {
            default: _withCtx(() => [
              _createVNode(_component_q_btn, {
                unelevated: "",
                color: "primary",
                onClick: $event => (_ctx.showPaywallDialog())
              }, {
                default: _withCtx(() => [...(_cache[0] || (_cache[0] = [
                  _createTextVNode("New paywall", -1 /* CACHED */)
                ]))]),
                _: 1 /* STABLE */
              }, 8 /* PROPS */, ["onClick"])
            ]),
            _: 1 /* STABLE */
          })
        ]),
        _: 1 /* STABLE */
      }),
      _createVNode(_component_q_card, null, {
        default: _withCtx(() => [
          _createVNode(_component_q_card_section, null, {
            default: _withCtx(() => [
              _createElementVNode("div", _hoisted_3, [
                _cache[2] || (_cache[2] = _createElementVNode("div", { class: "col" }, [
                  _createElementVNode("h5", { class: "text-subtitle1 q-my-none" }, "Paywalls")
                ], -1 /* CACHED */)),
                _createElementVNode("div", _hoisted_4, [
                  _createVNode(_component_q_btn, {
                    flat: "",
                    color: "grey",
                    onClick: _ctx.exportCSV
                  }, {
                    default: _withCtx(() => [...(_cache[1] || (_cache[1] = [
                      _createTextVNode("Export to CSV", -1 /* CACHED */)
                    ]))]),
                    _: 1 /* STABLE */
                  }, 8 /* PROPS */, ["onClick"])
                ])
              ]),
              _createVNode(_component_q_table, {
                dense: "",
                flat: "",
                rows: _ctx.paywalls,
                "row-key": "id",
                columns: _ctx.paywallsTable.columns,
                pagination: _ctx.paywallsTable.pagination,
                "onUpdate:pagination": $event => ((_ctx.paywallsTable.pagination) = $event)
              }, {
                header: _withCtx((props) => [
                  _createVNode(_component_q_tr, { props: props }, {
                    default: _withCtx(() => [
                      _createVNode(_component_q_th, { "auto-width": "" }),
                      (_openBlock(true), _createElementBlock(_Fragment, null, _renderList(props.cols, (col) => {
                        return (_openBlock(), _createBlock(_component_q_th, {
                          key: col.name,
                          props: props,
                          textContent: _toDisplayString(col.label)
                        }, null, 8 /* PROPS */, ["props", "textContent"]))
                      }), 128 /* KEYED_FRAGMENT */)),
                      _createVNode(_component_q_th, { "auto-width": "" })
                    ]),
                    _: 2 /* DYNAMIC */
                  }, 1032 /* PROPS, DYNAMIC_SLOTS */, ["props"])
                ]),
                body: _withCtx((props) => [
                  _createVNode(_component_q_tr, { props: props }, {
                    default: _withCtx(() => [
                      _createVNode(_component_q_td, { "auto-width": "" }, {
                        default: _withCtx(() => [
                          _createVNode(_component_q_btn, {
                            unelevated: "",
                            dense: "",
                            size: "sm",
                            icon: "launch",
                            color: (_ctx.$q.dark.isActive) ? 'grey-7' : 'grey-5',
                            onClick: $event => (_ctx.open(props.row.displayUrl))
                          }, null, 8 /* PROPS */, ["color", "onClick"]),
                          _createVNode(_component_q_btn, {
                            unelevated: "",
                            dense: "",
                            size: "sm",
                            icon: "link",
                            color: (_ctx.$q.dark.isActive) ? 'grey-7' : 'grey-5',
                            onClick: $event => (_ctx.copyToClipboard(props.row.displayUrl)),
                            class: "q-ml-sm"
                          }, {
                            default: _withCtx(() => [
                              _createVNode(_component_q_tooltip, null, {
                                default: _withCtx(() => [...(_cache[3] || (_cache[3] = [
                                  _createTextVNode("Copy paywall link", -1 /* CACHED */)
                                ]))]),
                                _: 1 /* STABLE */
                              })
                            ]),
                            _: 1 /* STABLE */
                          }, 8 /* PROPS */, ["color", "onClick"]),
                          _createVNode(_component_q_btn, {
                            onClick: $event => (_ctx.editPaywall(props.row.id)),
                            unelevated: "",
                            dense: "",
                            size: "sm",
                            icon: "edit",
                            color: (_ctx.$q.dark.isActive) ? 'grey-7' : 'grey-5',
                            class: "q-ml-sm"
                          }, null, 8 /* PROPS */, ["onClick", "color"])
                        ]),
                        _: 2 /* DYNAMIC */
                      }, 1024 /* DYNAMIC_SLOTS */),
                      (_openBlock(true), _createElementBlock(_Fragment, null, _renderList(props.cols, (col) => {
                        return (_openBlock(), _createBlock(_component_q_td, {
                          key: col.name,
                          props: props,
                          textContent: _toDisplayString(col.value)
                        }, null, 8 /* PROPS */, ["props", "textContent"]))
                      }), 128 /* KEYED_FRAGMENT */)),
                      _createVNode(_component_q_td, { "auto-width": "" }, {
                        default: _withCtx(() => [
                          _createVNode(_component_q_btn, {
                            flat: "",
                            dense: "",
                            size: "sm",
                            onClick: $event => (_ctx.deletePaywall(props.row.id)),
                            icon: "cancel",
                            color: "pink"
                          }, null, 8 /* PROPS */, ["onClick"])
                        ]),
                        _: 2 /* DYNAMIC */
                      }, 1024 /* DYNAMIC_SLOTS */)
                    ]),
                    _: 2 /* DYNAMIC */
                  }, 1032 /* PROPS, DYNAMIC_SLOTS */, ["props"])
                ]),
                _: 1 /* STABLE */
              }, 8 /* PROPS */, ["rows", "columns", "pagination", "onUpdate:pagination"])
            ]),
            _: 1 /* STABLE */
          })
        ]),
        _: 1 /* STABLE */
      })
    ]),
    _createElementVNode("div", _hoisted_5, [
      _createVNode(_component_q_card, null, {
        default: _withCtx(() => [
          _createVNode(_component_q_card_section, null, {
            default: _withCtx(() => [...(_cache[4] || (_cache[4] = [
              _createElementVNode("h6", { class: "text-subtitle1 q-my-none" }, "LNbits paywall extension", -1 /* CACHED */)
            ]))]),
            _: 1 /* STABLE */
          }),
          _createVNode(_component_q_card_section, { class: "q-pa-none" }, {
            default: _withCtx(() => [
              _createVNode(_component_q_separator),
              _createVNode(_component_q_list, null, {
                default: _withCtx(() => [
                  _createVNode(_component_q_expansion_item, {
                    icon: "swap_vertical_circle",
                    label: "API info"
                  }, {
                    default: _withCtx(() => [...(_cache[5] || (_cache[5] = [
                      _createElementVNode("div", { class: "q-pa-md" }, [
                        _createTextVNode(" Use the account API under "),
                        _createElementVNode("code", null, "/api/v1/ext/paygate"),
                        _createTextVNode(" to manage paywalls. POST the amount to "),
                        _createElementVNode("code", null, "/paywalls/invoice/{id}"),
                        _createTextVNode(" and send the returned private receipt to "),
                        _createElementVNode("code", null, "/paywalls/check_invoice/{id}"),
                        _createTextVNode(" to unlock. ")
                      ], -1 /* CACHED */)
                    ]))]),
                    _: 1 /* STABLE */
                  })
                ]),
                _: 1 /* STABLE */
              })
            ]),
            _: 1 /* STABLE */
          })
        ]),
        _: 1 /* STABLE */
      })
    ]),
    _createVNode(_component_q_dialog, {
      modelValue: _ctx.formDialog.show,
      "onUpdate:modelValue": $event => ((_ctx.formDialog.show) = $event),
      position: "top"
    }, {
      default: _withCtx(() => [
        (_ctx.formDialog.show)
          ? (_openBlock(), _createBlock(_component_q_card, {
              key: 0,
              class: "q-pa-lg q-pt-xl lnbits__dialog-card"
            }, {
              default: _withCtx(() => [
                _createVNode(_component_q_form, {
                  onSubmit: _ctx.save,
                  class: "q-gutter-md"
                }, {
                  default: _withCtx(() => [
                    _createVNode(_component_q_select, {
                      filled: "",
                      dense: "",
                      "emit-value": "",
                      "map-options": "",
                      modelValue: _ctx.formDialog.data.wallet,
                      "onUpdate:modelValue": $event => ((_ctx.formDialog.data.wallet) = $event),
                      options: _ctx.wallets,
                      label: "Wallet *"
                    }, null, 8 /* PROPS */, ["modelValue", "onUpdate:modelValue", "options"]),
                    _createVNode(_component_q_input, {
                      filled: "",
                      dense: "",
                      modelValue: _ctx.formDialog.data.memo,
                      "onUpdate:modelValue": $event => ((_ctx.formDialog.data.memo) = $event),
                      modelModifiers: { trim: true },
                      label: "Title *",
                      placeholder: "LNbits paywall",
                      hint: "If using file download use the file name as the title. (file.zip)"
                    }, null, 8 /* PROPS */, ["modelValue", "onUpdate:modelValue"]),
                    _createVNode(_component_q_select, {
                      filled: "",
                      dense: "",
                      "emit-value": "",
                      modelValue: _ctx.formDialog.data.currency,
                      "onUpdate:modelValue": $event => ((_ctx.formDialog.data.currency) = $event),
                      options: _ctx.currencyOptions,
                      label: "Currency"
                    }, null, 8 /* PROPS */, ["modelValue", "onUpdate:modelValue", "options"]),
                    (_ctx.formDialog.data.currency != 'sat' && _ctx.fiatProviders.length > 0)
                      ? (_openBlock(), _createBlock(_component_q_select, {
                          key: 0,
                          filled: "",
                          dense: "",
                          "emit-value": "",
                          modelValue: _ctx.formDialog.data.fiat_provider,
                          "onUpdate:modelValue": $event => ((_ctx.formDialog.data.fiat_provider) = $event),
                          options: _ctx.fiatProviders,
                          label: "Fiat payments",
                          hint: "Choose what fiat platform to use for fiat payments."
                        }, _createSlots({ _: 2 /* DYNAMIC */ }, [
                          (_ctx.formDialog.data.fiat_provider)
                            ? {
                                name: "append",
                                fn: _withCtx(() => [
                                  _createVNode(_component_q_icon, {
                                    name: "cancel",
                                    onClick: _withModifiers($event => (_ctx.formDialog.data.fiat_provider = null), ["stop","prevent"]),
                                    class: "cursor-pointer"
                                  }, null, 8 /* PROPS */, ["onClick"])
                                ]),
                                key: "0"
                              }
                            : undefined
                        ]), 1032 /* PROPS, DYNAMIC_SLOTS */, ["modelValue", "onUpdate:modelValue", "options"]))
                      : _createCommentVNode("v-if", true),
                    _createVNode(_component_q_input, {
                      filled: "",
                      dense: "",
                      inputmode: "numeric",
                      step: _ctx.formDialog.data.currency === 'sat' ? 1 : 0.01,
                      modelValue: _ctx.formDialog.data.amount,
                      "onUpdate:modelValue": $event => ((_ctx.formDialog.data.amount) = $event),
                      modelModifiers: { number: true },
                      type: "number",
                      label: "Amount *",
                      hint: "This is the minimum amount users can pay/donate."
                    }, null, 8 /* PROPS */, ["step", "modelValue", "onUpdate:modelValue"]),
                    _createVNode(_component_q_select, {
                      filled: "",
                      dense: "",
                      "emit-value": "",
                      modelValue: _ctx.formDialog.data.type,
                      "onUpdate:modelValue": $event => ((_ctx.formDialog.data.type) = $event),
                      options: _ctx.paywallTypeOptions,
                      label: "Paywall Type"
                    }, null, 8 /* PROPS */, ["modelValue", "onUpdate:modelValue", "options"]),
                    (_ctx.formDialog.data.type.id == 'url')
                      ? (_openBlock(), _createElementBlock("div", _hoisted_6, [
                          _createVNode(_component_q_input, {
                            filled: "",
                            dense: "",
                            modelValue: _ctx.formDialog.data.url,
                            "onUpdate:modelValue": $event => ((_ctx.formDialog.data.url) = $event),
                            modelModifiers: { trim: true },
                            type: "url",
                            label: "URL *"
                          }, null, 8 /* PROPS */, ["modelValue", "onUpdate:modelValue"])
                        ]))
                      : (_ctx.formDialog.data.type.id == 'file')
                        ? (_openBlock(), _createElementBlock("div", _hoisted_7, [
                            _createVNode(_component_q_input, {
                              filled: "",
                              dense: "",
                              modelValue: _ctx.formDialog.data.fileUrl,
                              "onUpdate:modelValue": $event => ((_ctx.formDialog.data.fileUrl) = $event),
                              modelModifiers: { trim: true },
                              type: "url",
                              label: "File URL *",
                              hint: "This is the location of the file. The client will never have direct access to it.",
                              class: "q-mb-sm"
                            }, null, 8 /* PROPS */, ["modelValue", "onUpdate:modelValue"]),
                            _createVNode(_component_q_banner, {
                              dense: "",
                              class: "q-my-sm"
                            }, {
                              default: _withCtx(() => [...(_cache[6] || (_cache[6] = [
                                _createTextVNode("Browser downloads support text, CSV, JSON, PNG, JPEG and WebP up to 512 KiB from a compatible server. Other files require a range client.", -1 /* CACHED */)
                              ]))]),
                              _: 1 /* STABLE */
                            }),
                            (_ctx.formDialog.data.has_headers)
                              ? (_openBlock(), _createBlock(_component_q_checkbox, {
                                  key: 0,
                                  modelValue: _ctx.formDialog.data.clear,
                                  "onUpdate:modelValue": $event => ((_ctx.formDialog.data.clear) = $event),
                                  label: "Clear stored headers"
                                }, null, 8 /* PROPS */, ["modelValue", "onUpdate:modelValue"]))
                              : _createCommentVNode("v-if", true),
                            _createElementVNode("div", _hoisted_8, [
                              _createElementVNode("div", _hoisted_9, [
                                _createVNode(_component_q_btn, {
                                  icon: "info",
                                  flat: "",
                                  size: "sm"
                                })
                              ]),
                              _cache[7] || (_cache[7] = _createElementVNode("div", { class: "col-11" }, [
                                _createElementVNode("small", { class: "" }, "An optional `{version}` placeholder can be used in the URL. Example: 'https://api.github.com/repos/lnbits/paywall/zipball/{version}'")
                              ], -1 /* CACHED */))
                            ]),
                            _createElementVNode("div", _hoisted_10, [
                              _createElementVNode("div", _hoisted_11, [
                                _createElementVNode("div", null, [
                                  _createVNode(_component_q_btn, {
                                    icon: "add",
                                    label: "Add Http Header",
                                    onClick: _ctx.addFileHttpHeader,
                                    size: "sm",
                                    unelevated: "",
                                    color: "secondary",
                                    class: "float-right"
                                  }, null, 8 /* PROPS */, ["onClick"])
                                ])
                              ])
                            ]),
                            (_openBlock(true), _createElementBlock(_Fragment, null, _renderList(_ctx.formDialog.data.headers, (header, index) => {
                              return (_openBlock(), _createElementBlock("div", _hoisted_12, [
                                _createElementVNode("div", _hoisted_13, [
                                  _createVNode(_component_q_input, {
                                    filled: "",
                                    dense: "",
                                    modelValue: header.key,
                                    "onUpdate:modelValue": $event => ((header.key) = $event),
                                    modelModifiers: { trim: true },
                                    label: "Key"
                                  }, null, 8 /* PROPS */, ["modelValue", "onUpdate:modelValue"])
                                ]),
                                _createElementVNode("div", _hoisted_14, [
                                  _createVNode(_component_q_input, {
                                    filled: "",
                                    dense: "",
                                    type: "password",
                                    modelValue: header.value,
                                    "onUpdate:modelValue": $event => ((header.value) = $event),
                                    modelModifiers: { trim: true },
                                    label: "Value",
                                    class: "q-pl-sm"
                                  }, null, 8 /* PROPS */, ["modelValue", "onUpdate:modelValue"])
                                ]),
                                _createElementVNode("div", _hoisted_15, [
                                  _createVNode(_component_q_btn, {
                                    onClick: $event => (_ctx.removeFileHttpHeader(index)),
                                    icon: "clear",
                                    size: "sm",
                                    unelevated: "",
                                    color: "primary",
                                    class: "float-right q-mt-sm"
                                  }, null, 8 /* PROPS */, ["onClick"])
                                ])
                              ]))
                            }), 256 /* UNKEYED_FRAGMENT */))
                          ]))
                        : _createCommentVNode("v-if", true),
                    _createVNode(_component_q_toggle, {
                      label: "Advanced",
                      modelValue: _ctx.formDialog.showAdvanced,
                      "onUpdate:modelValue": $event => ((_ctx.formDialog.showAdvanced) = $event),
                      class: "q-mt-md"
                    }, null, 8 /* PROPS */, ["modelValue", "onUpdate:modelValue"]),
                    (_ctx.formDialog.showAdvanced)
                      ? (_openBlock(), _createElementBlock("div", _hoisted_16, [
                          _createVNode(_component_q_input, {
                            filled: "",
                            dense: "",
                            autogrow: "",
                            modelValue: _ctx.formDialog.data.description,
                            "onUpdate:modelValue": $event => ((_ctx.formDialog.data.description) = $event),
                            modelModifiers: { trim: true },
                            label: "Description"
                          }, null, 8 /* PROPS */, ["modelValue", "onUpdate:modelValue"]),
                          _createVNode(_component_q_list, null, {
                            default: _withCtx(() => [
                              _createVNode(_component_q_item, {
                                tag: "label",
                                class: "rounded-borders"
                              }, {
                                default: _withCtx(() => [
                                  _createVNode(_component_q_item_section, { avatar: "" }, {
                                    default: _withCtx(() => [
                                      _createVNode(_component_q_checkbox, {
                                        modelValue: _ctx.formDialog.data.remembers,
                                        "onUpdate:modelValue": $event => ((_ctx.formDialog.data.remembers) = $event),
                                        color: "primary"
                                      }, null, 8 /* PROPS */, ["modelValue", "onUpdate:modelValue"])
                                    ]),
                                    _: 1 /* STABLE */
                                  }),
                                  _createVNode(_component_q_item_section, null, {
                                    default: _withCtx(() => [
                                      _createVNode(_component_q_item_label, null, {
                                        default: _withCtx(() => [...(_cache[8] || (_cache[8] = [
                                          _createTextVNode("Remember payments", -1 /* CACHED */)
                                        ]))]),
                                        _: 1 /* STABLE */
                                      }),
                                      _createVNode(_component_q_item_label, { caption: "" }, {
                                        default: _withCtx(() => [...(_cache[9] || (_cache[9] = [
                                          _createTextVNode("A succesful payment will be registered in the browser's storage, so the user doesn't need to pay again to access the URL.", -1 /* CACHED */)
                                        ]))]),
                                        _: 1 /* STABLE */
                                      })
                                    ]),
                                    _: 1 /* STABLE */
                                  })
                                ]),
                                _: 1 /* STABLE */
                              })
                            ]),
                            _: 1 /* STABLE */
                          })
                        ]))
                      : _createCommentVNode("v-if", true),
                    _createElementVNode("div", _hoisted_17, [
                      _createVNode(_component_q_btn, {
                        unelevated: "",
                        color: "primary",
                        disable: !_ctx.isValidForm,
                        type: "submit",
                        label: _ctx.formDialog.data.id ? 'Update Paywall' : 'Create paywall'
                      }, null, 8 /* PROPS */, ["disable", "label"]),
                      _withDirectives((_openBlock(), _createBlock(_component_q_btn, {
                        flat: "",
                        color: "grey",
                        class: "q-ml-auto"
                      }, {
                        default: _withCtx(() => [...(_cache[10] || (_cache[10] = [
                          _createTextVNode("Cancel", -1 /* CACHED */)
                        ]))]),
                        _: 1 /* STABLE */
                      })), [
                        [_directive_close_popup]
                      ])
                    ])
                  ]),
                  _: 1 /* STABLE */
                }, 8 /* PROPS */, ["onSubmit"])
              ]),
              _: 1 /* STABLE */
            }))
          : _createCommentVNode("v-if", true)
      ]),
      _: 1 /* STABLE */
    }, 8 /* PROPS */, ["modelValue", "onUpdate:modelValue"])
  ]))
}
})()
const publicView = (()=>{
const { toDisplayString: _toDisplayString, createElementVNode: _createElementVNode, vShow: _vShow, withDirectives: _withDirectives, createTextVNode: _createTextVNode, resolveComponent: _resolveComponent, withCtx: _withCtx, openBlock: _openBlock, createBlock: _createBlock, createCommentVNode: _createCommentVNode, createVNode: _createVNode, createElementBlock: _createElementBlock, withModifiers: _withModifiers } = Vue

const _hoisted_1 = { class: "row q-col-gutter-md justify-center" }
const _hoisted_2 = { class: "col-12 col-sm-8 col-md-5 col-lg-4" }
const _hoisted_3 = ["textContent"]
const _hoisted_4 = ["textContent"]
const _hoisted_5 = {
  key: 0,
  class: "q-mt-lg"
}
const _hoisted_6 = { class: "row q-mt-lg" }
const _hoisted_7 = {
  key: 0,
  class: "flex flex-center q-mt-lg"
}
const _hoisted_8 = {
  key: 1,
  class: "q-mt-lg"
}
const _hoisted_9 = { class: "row q-mt-lg" }
const _hoisted_10 = { key: 1 }
const _hoisted_11 = { key: 2 }
const _hoisted_12 = ["textContent"]
const _hoisted_13 = { class: "row q-mt-lg" }

return function render(_ctx, _cache) {
  const _component_q_banner = _resolveComponent("q-banner")
  const _component_q_input = _resolveComponent("q-input")
  const _component_q_btn = _resolveComponent("q-btn")
  const _component_q_spinner = _resolveComponent("q-spinner")
  const _component_q_form = _resolveComponent("q-form")
  const _component_lnbits_qrcode = _resolveComponent("lnbits-qrcode")
  const _component_q_separator = _resolveComponent("q-separator")
  const _component_q_card_section = _resolveComponent("q-card-section")
  const _component_q_card = _resolveComponent("q-card")

  return (_openBlock(), _createElementBlock("div", _hoisted_1, [
    _createElementVNode("div", _hoisted_2, [
      _createVNode(_component_q_card, { class: "q-pa-lg" }, {
        default: _withCtx(() => [
          _createVNode(_component_q_card_section, { class: "q-pa-none" }, {
            default: _withCtx(() => [
              _createElementVNode("h5", {
                class: "text-subtitle1 q-mt-none q-mb-sm",
                textContent: _toDisplayString(_ctx.paywallMemo)
              }, null, 8 /* PROPS */, _hoisted_3),
              _withDirectives(_createElementVNode("p", {
                textContent: _toDisplayString(_ctx.paywallDescription)
              }, null, 8 /* PROPS */, _hoisted_4), [
                [_vShow, _ctx.paywallDescription]
              ]),
              (!_ctx.redirectUrl && !_ctx.file)
                ? (_openBlock(), _createElementBlock("div", _hoisted_5, [
                    (_ctx.gate.kind === 'file')
                      ? (_openBlock(), _createBlock(_component_q_banner, {
                          key: 0,
                          dense: ""
                        }, {
                          default: _withCtx(() => [...(_cache[0] || (_cache[0] = [
                            _createTextVNode("Browser downloads support text, CSV, JSON, PNG, JPEG and WebP up to 512 KiB. Other files require the Paygate range client.", -1 /* CACHED */)
                          ]))]),
                          _: 1 /* STABLE */
                        }))
                      : _createCommentVNode("v-if", true),
                    _createVNode(_component_q_form, {
                      onSubmit: _withModifiers($event => (_ctx.createInvoice()), ["prevent"])
                    }, {
                      default: _withCtx(() => [
                        _createVNode(_component_q_input, {
                          filled: "",
                          modelValue: _ctx.userAmount,
                          "onUpdate:modelValue": $event => ((_ctx.userAmount) = $event),
                          modelModifiers: { number: true },
                          type: "number",
                          step: _ctx.paywallCurrency === 'sat' ? 1 : 0.01,
                          min: _ctx.paywallAmount,
                          suffix: _ctx.paywallCurrency,
                          label: "Choose an amount *",
                          hint: `Minimum ${_ctx.formattedAmount}`
                        }, null, 8 /* PROPS */, ["modelValue", "onUpdate:modelValue", "step", "min", "suffix", "hint"]),
                        _createElementVNode("div", _hoisted_6, [
                          _createVNode(_component_q_btn, {
                            unelevated: "",
                            color: "primary",
                            disable: _ctx.userAmount <= 0 || _ctx.userAmount < _ctx.paywallAmount || !!_ctx.paymentReq || _ctx.loading,
                            onClick: $event => (_ctx.createInvoice()),
                            label: _ctx.paywallFiat ? 'Pay in sats' : 'Pay'
                          }, null, 8 /* PROPS */, ["disable", "onClick", "label"]),
                          (_ctx.paywallFiat)
                            ? (_openBlock(), _createBlock(_component_q_btn, {
                                key: 0,
                                unelevated: "",
                                outline: "",
                                class: "q-ml-sm",
                                color: "primary",
                                disable: _ctx.userAmount <= 0 || _ctx.userAmount < _ctx.paywallAmount || !!_ctx.paymentReq || _ctx.loading,
                                onClick: $event => (_ctx.createInvoice(true))
                              }, {
                                default: _withCtx(() => [...(_cache[1] || (_cache[1] = [
                                  _createTextVNode("Pay in fiat", -1 /* CACHED */)
                                ]))]),
                                _: 1 /* STABLE */
                              }, 8 /* PROPS */, ["disable", "onClick"]))
                            : _createCommentVNode("v-if", true)
                        ]),
                        (_ctx.loading)
                          ? (_openBlock(), _createElementBlock("div", _hoisted_7, [
                              _createVNode(_component_q_spinner, {
                                color: "primary",
                                size: "3em"
                              })
                            ]))
                          : _createCommentVNode("v-if", true)
                      ]),
                      _: 1 /* STABLE */
                    }, 8 /* PROPS */, ["onSubmit"]),
                    (_ctx.paymentReq)
                      ? (_openBlock(), _createElementBlock("div", _hoisted_8, [
                          (_ctx.fiat)
                            ? (_openBlock(), _createBlock(_component_q_btn, {
                                key: 0,
                                color: "primary",
                                label: "Open checkout",
                                onClick: $event => (_ctx.open(_ctx.paymentReq))
                              }, null, 8 /* PROPS */, ["onClick"]))
                            : (_openBlock(), _createBlock(_component_lnbits_qrcode, {
                                key: 1,
                                value: _ctx.paymentReq
                              }, null, 8 /* PROPS */, ["value"])),
                          _createElementVNode("div", _hoisted_9, [
                            _createVNode(_component_q_btn, {
                              outline: "",
                              color: "grey",
                              onClick: $event => (_ctx.copyText(_ctx.paymentReq))
                            }, {
                              default: _withCtx(() => [...(_cache[2] || (_cache[2] = [
                                _createTextVNode("Copy invoice", -1 /* CACHED */)
                              ]))]),
                              _: 1 /* STABLE */
                            }, 8 /* PROPS */, ["onClick"]),
                            _createVNode(_component_q_btn, {
                              onClick: _ctx.cancelPayment,
                              flat: "",
                              color: "grey",
                              class: "q-ml-auto"
                            }, {
                              default: _withCtx(() => [...(_cache[3] || (_cache[3] = [
                                _createTextVNode("Cancel", -1 /* CACHED */)
                              ]))]),
                              _: 1 /* STABLE */
                            }, 8 /* PROPS */, ["onClick"])
                          ])
                        ]))
                      : _createCommentVNode("v-if", true)
                  ]))
                : (_ctx.file)
                  ? (_openBlock(), _createElementBlock("div", _hoisted_10, [
                      _cache[5] || (_cache[5] = _createElementVNode("p", null, "Access granted. Keep your receipt private.", -1 /* CACHED */)),
                      (_ctx.versioned)
                        ? (_openBlock(), _createBlock(_component_q_input, {
                            key: 0,
                            label: "File version",
                            modelValue: _ctx.version,
                            "onUpdate:modelValue": $event => ((_ctx.version) = $event),
                            modelModifiers: { trim: true },
                            maxlength: "64"
                          }, null, 8 /* PROPS */, ["modelValue", "onUpdate:modelValue"]))
                        : _createCommentVNode("v-if", true),
                      _createVNode(_component_q_btn, {
                        color: "primary",
                        class: "q-mt-sm q-mr-sm",
                        label: "Download file",
                        loading: _ctx.downloading,
                        disable: _ctx.versioned && !_ctx.version,
                        onClick: _ctx.download
                      }, null, 8 /* PROPS */, ["loading", "disable", "onClick"]),
                      _cache[6] || (_cache[6] = _createElementVNode("p", { class: "q-mt-md" }, "For the range client, copy the receipt below.", -1 /* CACHED */)),
                      _createVNode(_component_q_btn, {
                        outline: "",
                        onClick: $event => (_ctx.copyText(JSON.stringify(_ctx.receipt)))
                      }, {
                        default: _withCtx(() => [...(_cache[4] || (_cache[4] = [
                          _createTextVNode("Copy private receipt", -1 /* CACHED */)
                        ]))]),
                        _: 1 /* STABLE */
                      }, 8 /* PROPS */, ["onClick"])
                    ]))
                  : (_openBlock(), _createElementBlock("div", _hoisted_11, [
                      _createVNode(_component_q_separator, { class: "q-my-lg" }),
                      _createElementVNode("p", null, [
                        _cache[7] || (_cache[7] = _createTextVNode(" You can access the URL behind this paywall:", -1 /* CACHED */)),
                        _cache[8] || (_cache[8] = _createElementVNode("br", null, null, -1 /* CACHED */)),
                        _createElementVNode("strong", {
                          class: "break",
                          textContent: _toDisplayString(_ctx.redirectUrl)
                        }, null, 8 /* PROPS */, _hoisted_12)
                      ]),
                      _createElementVNode("div", _hoisted_13, [
                        _createVNode(_component_q_btn, {
                          outline: "",
                          color: "grey",
                          onClick: $event => (_ctx.open(_ctx.redirectUrl))
                        }, {
                          default: _withCtx(() => [...(_cache[9] || (_cache[9] = [
                            _createTextVNode("Open URL", -1 /* CACHED */)
                          ]))]),
                          _: 1 /* STABLE */
                        }, 8 /* PROPS */, ["onClick"])
                      ])
                    ]))
            ]),
            _: 1 /* STABLE */
          })
        ]),
        _: 1 /* STABLE */
      })
    ])
  ]))
}
})()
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
