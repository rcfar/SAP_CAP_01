sap.ui.define([
    "sap/ui/core/mvc/Controller",
    "sap/m/MessageToast",
    "sap/m/MessageBox",
    "sap/ui/model/json/JSONModel",
    "sap/ui/model/Filter",
    "sap/ui/model/FilterOperator"
], function (Controller, MessageToast, MessageBox, JSONModel, Filter, FilterOperator) {
    "use strict";

    return Controller.extend("custombookshop.controller.View1", {

        onInit: function () {
            const oFormModel = new JSONModel({
                title: "",
                author: "",
                price: "",
                stock: "",
                location: "",
                genre: ""
            });
            this.getView().setModel(oFormModel, "form");

            this._oEditContext = null;

            const oView = this.getView();
            oView.byId("panelCadastro").setVisible(false);
            oView.byId("panelLista").setVisible(true);
        },

        // ===============================
        // 📘 FORMULÁRIO: CRIAR / EDITAR
        // ===============================
        submit: function () {
            const oModel = this.getOwnerComponent().getModel();
            const oForm = this.getView().getModel("form").getData();

            if (!oForm.title || !oForm.author) {
                MessageBox.warning("Título e Autor são obrigatórios.");
                return;
            }

            // 🔹 EDIÇÃO DE REGISTRO EXISTENTE
            if (this._oEditContext) {
                const oContext = this._oEditContext;

                // define propriedades alteradas
                oContext.setProperty("title", oForm.title);
                oContext.setProperty("author", oForm.author);
                oContext.setProperty("price", oForm.price);
                oContext.setProperty("stock", oForm.stock);
                oContext.setProperty("location", oForm.location);
                oContext.setProperty("genre", oForm.genre);

                // pega o grupo de update ativo ou usa o padrão
                const sGroup = oContext.getUpdateGroupId() || "updateGroup";

                // força o envio das alterações pendentes
                oModel.submitBatch(sGroup)
                    .then(() => {
                        //MessageToast.show("Livro atualizado com sucesso!");
                        this._oEditContext = null;
//teste git
                        const oTable = this.byId("bookTable");
                        oTable.removeSelections(true);

                        this.getView().byId("panelCadastro").setVisible(false);
                        this.getView().byId("panelLista").setVisible(true);
                        this.onRefreshList();
                    })
                    .catch((err) => {
                        console.error("Erro ao atualizar livro:", err);
                        MessageBox.error("Falha ao atualizar o livro.");
                    });
                return;
            }

            // 🔹 CRIAÇÃO DE NOVO REGISTRO
            const oListBinding = oModel.bindList("/Books");
            const oContext = oListBinding.create(oForm);

            oContext.created().then(() => {
                MessageToast.show("Livro criado com sucesso!");
                this.getView().getModel("form").setData({
                    title: "",
                    author: "",
                    price: "",
                    stock: "",
                    location: "",
                    genre: ""
                });

                this.onRefreshList();
                this.getView().byId("panelCadastro").setVisible(false);
                this.getView().byId("panelLista").setVisible(true);
            }).catch((err) => {
                console.error("Erro ao criar livro:", err);
                MessageBox.error("Falha ao salvar o livro.");
            });
        },

        onCancel: function () {
            this.getView().getModel("form").setData({
                title: "",
                author: "",
                price: "",
                stock: "",
                location: "",
                genre: ""
            });

            this._oEditContext = null;
            MessageToast.show("Formulário limpo.");
        },

        // ===============================
        // ✏️ EDIÇÃO DE REGISTROS
        // ===============================
        onEditSelected: function () {
            const oTable = this.byId("bookTable");
            const aSelectedItems = oTable.getSelectedItems();

            if (aSelectedItems.length !== 1) {
                MessageBox.information("Selecione apenas um livro para editar.");
                return;
            }

            const oContext = aSelectedItems[0].getBindingContext();
            const oData = oContext.getObject();

            this._oEditContext = oContext;

            this.getView().getModel("form").setData({
                title: oData.title,
                author: oData.author,
                price: oData.price,
                stock: oData.stock,
                location: oData.location,
                genre: oData.genre
            });

            this.byId("cadastroTitle").setText("Editar Livro");
            this.byId("panelCadastro").setVisible(true);
            this.byId("panelLista").setVisible(false);
        },

        // ===============================
        // 🧭 TOOLHEADER
        // ===============================
        onLogoPressed: function () {
            MessageToast.show("Logo da Petrobras clicado");
        },

        onSearch: function (oEvent) {
            const query = oEvent.getParameter("newValue");
            MessageToast.show("Busca: " + query);
        },

        onListSearch: function (oEvent) {
            const sQuery = oEvent.getParameter("newValue");
            const oTable = this.byId("bookTable");
            const oBinding = oTable.getBinding("items");

            if (oBinding) {
                if (sQuery) {
                    const oFilter1 = new Filter("title", FilterOperator.Contains, sQuery);
                    const oFilter2 = new Filter("author", FilterOperator.Contains, sQuery);
                    const oCombined = new Filter({ filters: [oFilter1, oFilter2], and: false });
                    oBinding.filter(oCombined);
                } else {
                    oBinding.filter([]);
                }
            }
        },

        // ===============================
        // 📂 SIDENAVIGATION
        // ===============================
        onToggleSideNav: function () {
            const oSideNav = this.byId("sideNavigation");
            const bExpanded = oSideNav.getExpanded();
            oSideNav.setExpanded(!bExpanded);
        },

        // ===============================
        // 🧱 NAVEGAÇÃO
        // ===============================
        onNavHome: function () {
            const oView = this.getView();
            oView.byId("panelCadastro").setVisible(false);
            oView.byId("panelLista").setVisible(true);
        },

        onNavAddBook: function () {
            const oView = this.getView();
            this._oEditContext = null;
            this.byId("cadastroTitle").setText("Cadastro de Livro");
            oView.byId("panelCadastro").setVisible(true);
            oView.byId("panelLista").setVisible(false);
        },

        onNavListBooks: function () {
            const oView = this.getView();
            oView.byId("panelCadastro").setVisible(false);
            oView.byId("panelLista").setVisible(true);
        },

        onRefreshList: function () {
            const oTable = this.byId("bookTable");
            const oBinding = oTable.getBinding("items");
            if (oBinding) {
                oBinding.refresh();
                oTable.removeSelections();
                MessageToast.show("Lista atualizada");
            }
        },

        // ===============================
        // 🗑️ DELETAR LIVROS
        // ===============================
        onDeleteSelected: function () {
            const oTable = this.byId("bookTable");
            const aSelectedItems = oTable.getSelectedItems();

            if (aSelectedItems.length === 0) {
                MessageBox.information("Selecione pelo menos um livro para excluir.");
                return;
            }

            MessageBox.confirm(`Deseja realmente excluir ${aSelectedItems.length} livro(s)?`, {
                title: "Confirmação",
                actions: [MessageBox.Action.OK, MessageBox.Action.CANCEL],
                emphasizedAction: MessageBox.Action.OK,
                onClose: (sAction) => {
                    if (sAction === MessageBox.Action.OK) {
                        const aPromises = aSelectedItems.map((oItem) => {
                            const oContext = oItem.getBindingContext();
                            return oContext.delete().catch((err) => {
                                console.error("Erro ao excluir:", err);
                            });
                        });

                        Promise.all(aPromises).then(() => {
                            MessageToast.show("Registros excluídos com sucesso!");
                            this.onRefreshList();
                        });
                    }
                }
            });
        },

        // ===============================
        // 📖 OUTROS
        // ===============================
        onBookPress: function (oEvent) {
            const oContext = oEvent.getSource().getBindingContext();
            const sTitle = oContext.getProperty("title");
            MessageToast.show(`Livro selecionado: ${sTitle}`);
        },

        onLogout: function () {
            MessageToast.show("Saindo do sistema...");
        }
    });
});
