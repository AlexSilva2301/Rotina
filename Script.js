document.addEventListener("DOMContentLoaded", function(){
    const META_MINIMA = 70;
    const tbody = document.querySelector("#tabela tbody");
    const progressBar = document.getElementById("progressBar");
    const mensagem = document.getElementById("mensagemAlerta");
    const arquivoInput = document.getElementById("arquivo");

    let chart = null;

    /* ========================
        CRIAR TABELA
    ======================== */
    function criarTabela(){
        tbody.innerHTML = "";

        for(let hora = 6; hora <= 23; hora++){
            const tr = document.createElement("tr");

            const tdHora = document.createElement("td");
            tdHora.innerHTML = `<input type="text" value="${hora}:00 - ${hora+1}:00">`;
            tr.appendChild(tdHora);

            for(let i = 0; i < 7; i++){
                const td = document.createElement("td");
                td.innerHTML = `
                    <input type="text" placeholder="Atividade"><br>
                    <input type="checkbox" class="atividade-check">
                `;
                tr.appendChild(td);
            }

            tbody.appendChild(tr);
        }
    }

    /* ========================
        PROGRESSO
    ======================== */
    function atualizarProgresso(){
        const checks = document.querySelectorAll(".atividade-check");
        const total = checks.length;

        let marcados = 0;
        let dias = [0,0,0,0,0,0,0];

        checks.forEach(check=>{
            if(check.checked){
                marcados++;

                const td = check.closest("td");
                const index = [...td.parentElement.children].indexOf(td);
                const dia = index - 1;

                if(dia >= 0 && dia < 7){
                    dias[dia]++;
                }
            }
        });

        const porcentagem = total ? Math.round((marcados/total)*100) : 0;

        progressBar.style.width = porcentagem + "%";
        progressBar.textContent = porcentagem + "%";

        atualizarMensagem(porcentagem);
        atualizarGrafico(dias);
    }

    /* ========================
        ALERTA
    ======================== */
    function atualizarMensagem(p){
        if(p >= META_MINIMA){
            mensagem.style.color = "green";
            mensagem.innerHTML = "🔥 Excelente! Você está cumprindo sua rotina!";
        }else if(p >= 40){
            mensagem.style.color = "orange";
            mensagem.innerHTML = "⚠️ Atenção! Você pode melhorar!";
        }else{
            mensagem.style.color = "red";
            mensagem.innerHTML = "🚨 Você precisa focar mais!";
        }
    }

    /* ========================
        GRÁFICO
    ======================== */
    function atualizarGrafico(dados){
        const ctx = document.getElementById("grafico").getContext("2d");

        if(chart){
            chart.destroy();
        }

        chart = new Chart(ctx,{
            type: "bar",
            data:{
                labels:["Seg","Ter","Qua","Qui","Sex","Sáb","Dom"],
                datasets:[{
                    label:"Concluídas",
                    data:dados,
                    backgroundColor: "#4CAF50"
                }]
            },
            options:{
                responsive:true,
                plugins:{
                    legend:{display:false}
                }
            }
        });
    }

    /* ========================
        SALVAR
    ======================== */
    function salvar(){
        const dados = [];

        document.querySelectorAll("#tabela tbody tr").forEach(tr=>{
            const linha = [];

            tr.querySelectorAll("td").forEach(td=>{
                const texto = td.querySelector("input[type='text']")?.value || "";
                const check = td.querySelector(".atividade-check")?.checked || false;

                linha.push({texto, check});
            });

            dados.push(linha);
        });

        localStorage.setItem("rotinaPro", JSON.stringify(dados));
        atualizarProgresso(); // Atualiza progresso após salvar
    }

    /* ========================
        CARREGAR
    ======================== */
    function carregar(){
        const dados = JSON.parse(localStorage.getItem("rotinaPro"));
        if(!dados) return;

        const linhas = document.querySelectorAll("#tabela tbody tr");

        dados.forEach((linha,i)=>{
            const colunas = linhas[i]?.querySelectorAll("td");
            if(!colunas) return;

            linha.forEach((celula,j)=>{
                const inputText = colunas[j]?.querySelector("input[type='text']");
                const inputCheck = colunas[j]?.querySelector(".atividade-check");

                if(inputText) inputText.value = celula.texto;
                if(inputCheck) inputCheck.checked = celula.check;
            });
        });
    }

    /* ========================
        EXPORTAR
    ======================== */
    function exportar(){
        const dados = localStorage.getItem("rotinaPro");
        if(!dados){
            alert("Nada para exportar!");
            return;
        }

        const blob = new Blob([dados], {type:"application/json"});
        const url = URL.createObjectURL(blob);

        const a = document.createElement("a");
        a.href = url;
        a.download = "rotina_backup.json";
        a.click();

        URL.revokeObjectURL(url);
    }

    /* ========================
        IMPORTAR
    ======================== */
    function importar(event){
        const file = event.target.files[0];
        if(!file) return;

        const reader = new FileReader();

        reader.onload = function(e){
            try{
                JSON.parse(e.target.result);
                localStorage.setItem("rotinaPro", e.target.result);
                carregar();
                atualizarProgresso();
                alert("Importado com sucesso!");
            }catch{
                alert("Arquivo inválido!");
            }
        };

        reader.readAsText(file);
    }

    /* ========================
        LIMPAR
    ======================== */
    function limpar(){
        if(confirm("Apagar tudo?")){
            localStorage.removeItem("rotinaPro");
            criarTabela();
            atualizarProgresso();
        }
    }

    /* ========================
        EVENTOS
    ======================== */
    document.addEventListener("change", function(e){
        if(e.target.matches(".atividade-check")){
            salvar();
            atualizarProgresso();
        }
    });

    document.addEventListener("input", function(e){
        if(e.target.type === "text"){
            salvar();
        }
    });

    arquivoInput.addEventListener("change", importar);

    /* ========================
        INIT
    ======================== */
    criarTabela();
    carregar();
    atualizarProgresso();

    // ============================================
    // CORREÇÃO: Expor as funções para os botões
    // ============================================
    window.salvar = function() { salvar(); };
    window.limpar = function() { limpar(); };
    window.exportar = function() { exportar(); };
    
    // Para o importar, já está funcionando via evento change
});