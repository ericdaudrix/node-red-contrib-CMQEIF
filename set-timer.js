module.exports = function(RED) {

    const axios = require("axios");

    function SetTimer(config) {

        RED.nodes.createNode(this, config);

        var node = this;

        node.cid = parseInt(config.cid,10);
        node.X = config.X;
        node.ip = config.ip;

        node.on('input', async function(msg) {

            const payload = {
                code: "request",
                cid: node.cid,
                adr: "/timer[" + node.X + "]/interval/setdata",
                data: {
                    newvalue: msg.payload
                }
            };

            const url = "http://" + node.ip;

            try {

                const response = await axios.post(url, payload);

                msg.payload = response.data;
                node.send(msg);

            } catch(err) {

                node.error("HTTP request error: " + err.message, msg);

            }

        });

    }

    RED.nodes.registerType("set-timer", SetTimer);
}

