module.exports = function(RED) {
    const axios = require("axios");

    function Warp10PostNode(config) {

        RED.nodes.createNode(this, config);
        var node = this;

        node.url = config.url;
        node.token = config.token;
        node.bufferSize = parseInt(config.bufferSize) || 10;
        node.flushInterval = parseInt(config.flushInterval) || 10;

        node.buffer = [];

        function updateStatus() {
            node.status({
                fill: "blue",
                shape: "dot",
                text: node.buffer.length + "/" + node.bufferSize
            });
        }

        async function sendBuffer(send) {

            if (node.buffer.length === 0) {
                return;
            }

            const payload = node.buffer.join("\n");

            try {

                const response = await axios.post(
                    node.url,
                    payload,
                    {
                        headers: {
                            "X-Warp10-Token": node.token,
                            "Content-Type": "text/plain"
                        }
                    }
                );

                send({
                    payload: payload,
                    statusCode: response.status
                });

                node.status({
                    fill: "green",
                    shape: "dot",
                    text: "sent " + node.buffer.length
                });

                node.buffer = [];

            } catch (err) {

                node.error("Warp10 POST error: " + err.message);

                node.status({
                    fill: "red",
                    shape: "ring",
                    text: "error"
                });

            }

            updateStatus();
        }

        node.on("input", async function(msg, send, done) {

            if (msg.payload !== undefined) {
                node.buffer.push(msg.payload);
            }

            if (node.buffer.length >= node.bufferSize) {
                await sendBuffer(send);
            }

            updateStatus();
            done();
        });

        node.timer = setInterval(() => {
            sendBuffer(() => {});
        }, node.flushInterval * 1000);

        node.on("close", function() {
            clearInterval(node.timer);
        });

    }

    RED.nodes.registerType("warp10-post", Warp10PostNode);
}